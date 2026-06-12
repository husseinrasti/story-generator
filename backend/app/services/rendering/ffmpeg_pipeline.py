import ffmpeg
from pathlib import Path
from typing import Optional, Tuple
from app.models.project import MotionEffect, Ratio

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
    def process_media(input_path: Path, output_path: Path, target_ratio: Ratio, duration: float, 
                      is_video: bool, trim_start: Optional[float] = None, motion: MotionEffect = MotionEffect.NONE):
        """
        Processes a single media file (scale, crop/pad, trim, motion, loop/freeze) and exports an intermediate video segment.
        """
        width, height = FFmpegPipeline.RATIO_MAP[target_ratio]
        
        if is_video:
            kwargs = {}
            if trim_start is not None:
                kwargs['ss'] = trim_start
            stream = ffmpeg.input(str(input_path), **kwargs)
            v_stream = stream.video
            
            # Scale and crop to fit target ratio
            v_stream = v_stream.filter("scale", width, height, force_original_aspect_ratio="increase")
            v_stream = v_stream.filter("crop", width, height)
            
            # Force duration (Rule 1 & 2 freeze frame handling)
            # tpad stops the stream and repeats the last frame if the duration is longer than the video
            v_stream = v_stream.filter("tpad", stop_mode="clone", stop_duration=duration)
            v_stream = v_stream.trim(duration=duration).setpts("PTS-STARTPTS")
            
        else:
            # Image handling
            stream = ffmpeg.input(str(input_path), loop=1, t=duration)
            v_stream = stream.video
            v_stream = v_stream.filter("scale", width, height, force_original_aspect_ratio="increase")
            v_stream = v_stream.filter("crop", width, height)
            v_stream = FFmpegPipeline._apply_motion(v_stream, motion, width, height)
            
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
    def mix_audio(video_path: Path, bg_music_path: Optional[Path], narration_paths: list[Tuple[float, Path]], output_path: Path):
        """
        Mixes background music and narrations into the final video.
        narration_paths is a list of (start_time_in_seconds, path_to_audio)
        """
        # For MVP, if there's no audio to mix, just copy
        if not bg_music_path and not narration_paths:
            import shutil
            shutil.copy2(video_path, output_path)
            return output_path

        main_input = ffmpeg.input(str(video_path))
        v_stream = main_input.video
        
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
            a_stream = ffmpeg.filter(audio_inputs, "amix", inputs=len(audio_inputs), duration="first")
            out = ffmpeg.output(v_stream, a_stream, str(output_path), vcodec="copy", acodec="aac")
        else:
            out = ffmpeg.output(v_stream, str(output_path), vcodec="copy", acodec="copy")
            
        out.run(overwrite_output=True, quiet=True)
        return output_path
