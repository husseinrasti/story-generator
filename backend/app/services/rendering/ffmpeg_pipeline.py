import ffmpeg
from pathlib import Path
from typing import Optional, Tuple
from app.models.project import MotionEffect, Ratio, Part, MediaType, LayoutType
from app.services.media.ffprobe_utils import FFprobeUtils

class FFmpegPipeline:
    
    RATIO_MAP = {
        Ratio.RATIO_9_16: (1080, 1920),
        Ratio.RATIO_16_9: (1920, 1080),
        Ratio.RATIO_1_1: (1080, 1080),
    }

    @staticmethod
    def _apply_motion(stream, effect: MotionEffect, width: int, height: int):
        """Applies basic motion effects using ffmpeg zoompan filter."""
        # Note: zoompan can be tricky with exact durations and fps, 
        # this is a simplified MVP implementation.
        if effect == MotionEffect.ZOOM_IN:
            return stream.filter("zoompan", z="min(zoom+0.0015,1.5)", d=1, x="iw/2-(iw/zoom)/2", y="ih/2-(ih/zoom)/2", s=f"{width}x{height}")
        elif effect == MotionEffect.ZOOM_OUT:
            return stream.filter("zoompan", z="max(1.5-0.0015,1)", d=1, x="iw/2-(iw/zoom)/2", y="ih/2-(ih/zoom)/2", s=f"{width}x{height}")
        elif effect == MotionEffect.PAN_LEFT:
            return stream.filter("zoompan", x="max(0,x-1)", y="0", z="1.2", d=1, s=f"{width}x{height}")
        elif effect == MotionEffect.PAN_RIGHT:
            return stream.filter("zoompan", x="min(max(0,x+1),iw-iw/zoom)", y="0", z="1.2", d=1, s=f"{width}x{height}")
        # Auto or None just returns the stream
        return stream

    @staticmethod
    def process_media(part: Part, project_dir: Path, output_path: Path, target_ratio: Ratio, duration: float):
        """
        Processes a single part's media configuration (Single or Split layouts),
        applying scaling, cropping, trimming, looping, motion effects,
        and saves an intermediate video segment.
        """
        width, height = FFmpegPipeline.RATIO_MAP[target_ratio]
        
        def get_media_path(source: Optional[str]) -> Optional[Path]:
            if not source or not source.strip():
                return None
            p = Path(source.strip())
            if p.exists() and p.is_file():
                return p
            p2 = project_dir / "media" / p.name
            if p2.exists() and p2.is_file():
                return p2
            return p

        def process_media_item(media, w: int, h: int) -> any:
            path = get_media_path(media.source if media else None)
            if not path or not path.exists():
                # Fallback to black color frame
                return ffmpeg.input(f"color=c=black:s={w}x{h}", f="lavfi", t=duration).video
            
            if media.type == MediaType.VIDEO:
                # Get duration
                orig_dur = 0.0
                try:
                    orig_dur = FFprobeUtils.get_duration(path)
                except Exception:
                    pass
                
                trim_start = media.trim_start or 0.0
                trim_end = media.trim_end or orig_dur
                trimmed_duration = trim_end - trim_start if (trim_end > trim_start) else orig_dur - trim_start
                if trimmed_duration <= 0:
                    trimmed_duration = duration
                
                input_args = {}
                if trim_start > 0:
                    input_args["ss"] = trim_start
                if media.trim_end is not None:
                    input_args["to"] = media.trim_end
                
                if duration > trimmed_duration:
                    input_args["stream_loop"] = -1
                
                stream = ffmpeg.input(str(path), **input_args)
                v = stream.video
                v = v.filter("scale", w, h, force_original_aspect_ratio="increase")
                v = v.filter("crop", w, h)
                v = v.filter("tpad", stop_mode="clone", stop_duration=duration)
                v = v.trim(duration=duration).setpts("PTS-STARTPTS")
            else:
                # Image
                stream = ffmpeg.input(str(path), loop=1, t=duration)
                v = stream.video
                v = v.filter("scale", w, h, force_original_aspect_ratio="increase")
                v = v.filter("crop", w, h)
                v = FFmpegPipeline._apply_motion(v, part.motion_effect, w, h)
                v = v.trim(duration=duration).setpts("PTS-STARTPTS")
            return v

        # Determine layout
        if part.layout == LayoutType.SINGLE or not part.media_b:
            v_stream = process_media_item(part.media_a, width, height)
        else:
            # Split Layout
            h1 = height // 2
            h2 = height - h1
            
            v_a = process_media_item(part.media_a, width, h1)
            v_b = process_media_item(part.media_b, width, h2)
            
            if part.layout == LayoutType.MEDIA_A_TOP:
                v_stream = ffmpeg.filter([v_a, v_b], 'vstack', inputs=2)
            else: # MEDIA_B_TOP
                v_stream = ffmpeg.filter([v_b, v_a], 'vstack', inputs=2)

        # Ensure standard framerate and pixel format
        v_stream = v_stream.filter("fps", fps=30, round="up").filter("format", "yuv420p")
        
        # Mute video (PRD: "All videos must be muted before rendering")
        # Generate silent audio stream so concat works flawlessly later
        a_stream = ffmpeg.input("anullsrc", f="lavfi", t=duration).audio

        out = ffmpeg.output(v_stream, a_stream, str(output_path), vcodec="libx264", acodec="aac", shortest=None, strict="experimental")
        out.run(overwrite_output=True, quiet=True)
        return output_path

    @staticmethod
    def concatenate_segments(segments: list[Path], output_path: Path):
        """Concatenates multiple video segments into one."""
        inputs = [ffmpeg.input(str(s)) for s in segments]
        # interleave video and audio streams
        streams = []
        for i in inputs:
            streams.append(i.video)
            streams.append(i.audio)
            
        concat = ffmpeg.concat(*streams, v=1, a=1)
        out = ffmpeg.output(concat, str(output_path), vcodec="libx264", acodec="aac")
        out.run(overwrite_output=True, quiet=True)
        return output_path

    @staticmethod
    def mix_audio(video_path: Path, bg_music_path: Optional[Path], narration_paths: list[Tuple[float, Path]], 
                  output_path: Path, ass_subtitle_path: Optional[Path] = None):
        """
        Mixes background music and narrations into the final video, and burns subtitles if ASS path is provided.
        """
        main_input = ffmpeg.input(str(video_path))
        v_stream = main_input.video
        
        # Burn subtitles if exists
        should_reencode = False
        if ass_subtitle_path and ass_subtitle_path.exists():
            v_stream = v_stream.filter("subtitles", str(ass_subtitle_path))
            should_reencode = True
            
        audio_inputs = []
        
        # Mix background music
        if bg_music_path:
            # Loop bg music if it's shorter than video, or trim if longer
            bg = ffmpeg.input(str(bg_music_path), stream_loop=-1)
            # PRD: If narration exists, lower volume of bg music.
            vol = "0.1" if narration_paths else "0.5"
            bg = bg.filter("volume", vol)
            audio_inputs.append(bg)
            
        # Mix narrations using adelay
        for start_time, n_path in narration_paths:
            n_input = ffmpeg.input(str(n_path))
            delay_ms = int(start_time * 1000)
            n_input = n_input.filter("adelay", f"{delay_ms}|{delay_ms}")
            audio_inputs.append(n_input)
            
        if audio_inputs:
            # We mix silent audio from original video too to keep length
            v_audio = main_input.audio
            audio_inputs.insert(0, v_audio)
            a_stream = ffmpeg.filter(audio_inputs, "amix", inputs=len(audio_inputs), duration="first")
            vcodec = "libx264" if should_reencode else "copy"
            out = ffmpeg.output(v_stream, a_stream, str(output_path), vcodec=vcodec, acodec="aac")
        else:
            if should_reencode:
                v_audio = main_input.audio
                out = ffmpeg.output(v_stream, v_audio, str(output_path), vcodec="libx264", acodec="aac")
            else:
                import shutil
                shutil.copy2(video_path, output_path)
                return output_path
            
        try:
            out.run(overwrite_output=True, quiet=False)
        except ffmpeg.Error as e:
            print("FFMPEG ERROR STDERR:")
            print(e.stderr.decode('utf-8') if e.stderr else "No stderr")
            raise e
        return output_path
