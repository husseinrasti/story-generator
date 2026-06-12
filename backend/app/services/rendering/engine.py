import os
from pathlib import Path
from typing import Tuple, List

from app.models.project import Project, MediaType, SubtitleStyle, Ratio
from app.services.storage.manager import StorageManager
from app.services.rendering.duration_calculator import DurationCalculator
from app.services.rendering.ffmpeg_pipeline import FFmpegPipeline
from app.providers.tts.kokoro_provider import KokoroTTSProvider
from app.providers.subtitle.whisper_provider import WhisperProvider

def generate_ass_file(project: Project, subs_dir: Path, output_ass_path: Path, parts_start_times: dict[str, float]) -> bool:
    import json
    
    width, height = 1080, 1920
    if project.ratio == Ratio.RATIO_16_9:
        width, height = 1920, 1080
    elif project.ratio == Ratio.RATIO_1_1:
        width, height = 1080, 1080
        
    style = project.subtitle_style
    
    # Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
    if style == SubtitleStyle.DOCUMENTARY:
        ass_style = f"Style: Default,Arial,{int(height * 0.03)},&H00FFFFFF,&H000000FF,&H00000000,&H99000000,1,0,0,0,100,100,0,0,3,1,0,2,10,10,{int(height * 0.08)},1"
    elif style == SubtitleStyle.NEWS:
        ass_style = f"Style: Default,Arial,{int(height * 0.025)},&H00000000,&H000000FF,&H00000000,&H0000FFFF,1,0,0,0,100,100,0,0,3,1,0,1,60,10,{int(height * 0.08)},1"
    elif style == SubtitleStyle.MINIMAL:
        ass_style = f"Style: Default,Arial,{int(height * 0.025)},&H00DDDDDD,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,2,10,10,{int(height * 0.06)},1"
    elif style == SubtitleStyle.PODCAST:
        ass_style = f"Style: Default,Arial,{int(height * 0.045)},&H00FFFFFF,&H000000FF,&H00000000,&H99000000,1,0,0,0,100,100,0,0,1,1.5,3,2,10,10,{int(height * 0.12)},1"
    elif style == SubtitleStyle.VIRAL:
        ass_style = f"Style: Default,Arial,{int(height * 0.055)},&H0000FFFF,&H000000FF,&H00000000,&H99000000,1,0,0,0,100,100,0,0,1,2.5,3,2,10,10,{int(height * 0.12)},1"
    else: # NONE
        return False
        
    lines = [
        "[Script Info]",
        "ScriptType: v4.00+",
        f"PlayResX: {width}",
        f"PlayResY: {height}",
        "WrapStyle: 0",
        "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        ass_style,
        "",
        "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"
    ]
    
    def format_ass_time(sec: float) -> str:
        h = int(sec // 3600)
        m = int((sec % 3600) // 60)
        s = int(sec % 60)
        cs = int(round((sec % 1) * 100))
        if cs >= 100:
            s += 1
            cs = 0
            if s >= 60:
                m += 1
                s = 0
                if m >= 60:
                    h += 1
                    m = 0
        return f"{h}:{m:02d}:{s:02d}.{cs:02d}"

    has_dialogues = False
    
    for part in project.parts:
        part_start = parts_start_times.get(part.id, 0.0)
        json_file = subs_dir / f"part_{part.id}_subs.json"
        if json_file.exists():
            try:
                with open(json_file, "r", encoding="utf-8") as f:
                    segments = json.load(f)
                for seg in segments:
                    start_time = part_start + seg["start"]
                    end_time = part_start + seg["end"]
                    text = seg["text"]
                    if style == SubtitleStyle.VIRAL:
                        text = text.upper()
                    lines.append(f"Dialogue: 0,{format_ass_time(start_time)},{format_ass_time(end_time)},Default,,0,0,0,,{text}")
                    has_dialogues = True
            except Exception as e:
                print(f"Error reading subtitle file {json_file}: {e}")
                
    if not has_dialogues:
        return False
        
    with open(output_ass_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
        
    return True

class RenderingEngine:
    @staticmethod
    def render_project(project: Project) -> Path:
        """
        Orchestrates the entire video generation pipeline.
        Returns the path to the final exported MP4.
        """
        project_dir = StorageManager._get_project_dir(project.id)
        cache_dir = project_dir / "cache"
        audio_dir = project_dir / "audio"
        subs_dir = project_dir / "subtitles"
        output_dir = project_dir / "output"
        media_dir = project_dir / "media"
        
        # 1. Generate TTS for Parts
        narration_mix_paths: List[Tuple[float, Path]] = []
        parts_start_times: dict[str, float] = {}
        current_time = 0.0
        
        segments = []
        
        for idx, part in enumerate(project.parts):
            parts_start_times[part.id] = current_time
            narration_path = None
            if part.narration_text:
                n_filename = audio_dir / f"part_{part.id}.wav"
                narration_path = KokoroTTSProvider.generate_audio(
                    text=part.narration_text,
                    preset=project.audio_settings.voice_preset,
                    speed=project.audio_settings.speed,
                    output_path=n_filename
                )
                
                # STT for subtitles
                WhisperProvider.generate_subtitles(narration_path, subs_dir)
                
            # 2. Calculate Part Duration
            part_duration = DurationCalculator.calculate_part_duration(part, project_dir, narration_path)
            
            # 3. Process Media (Generate video segment)
            segment_out = cache_dir / f"segment_{part.id}.mp4"
            
            FFmpegPipeline.process_media(
                part=part,
                project_dir=project_dir,
                output_path=segment_out,
                target_ratio=project.ratio,
                duration=part_duration
            )
            
            segments.append(segment_out)
            
            if narration_path:
                narration_mix_paths.append((current_time, narration_path))
                
            current_time += part_duration
            
        # 4. Concatenate segments
        concat_out = cache_dir / "concatenated.mp4"
        FFmpegPipeline.concatenate_segments(segments, concat_out)
        
        # 5. Build Subtitle ASS File if necessary
        ass_path = cache_dir / "subtitles.ass"
        has_subs = generate_ass_file(project, subs_dir, ass_path, parts_start_times)
        
        # 6. Mix Audio and Burn Subtitles
        bg_music_path = None
        if project.audio_settings.bg_music and project.audio_settings.bg_music.path:
            p = Path(project.audio_settings.bg_music.path)
            if p.exists() and p.is_file():
                bg_music_path = p
            else:
                p2 = media_dir / p.name
                if p2.exists() and p2.is_file():
                    bg_music_path = p2
                
        final_video_out = output_dir / f"{project.title.replace(' ', '_')}_final.mp4"
        FFmpegPipeline.mix_audio(
            video_path=concat_out,
            bg_music_path=bg_music_path,
            narration_paths=narration_mix_paths,
            output_path=final_video_out,
            ass_subtitle_path=ass_path if has_subs else None
        )
        
        return final_video_out
