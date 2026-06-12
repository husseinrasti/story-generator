from pathlib import Path
from typing import Optional
from app.models.project import Part, MediaType
from app.services.media.ffprobe_utils import FFprobeUtils

class DurationCalculator:
    @staticmethod
    def calculate_part_duration(part: Part, project_dir: Path, narration_audio_path: Optional[Path] = None) -> float:
        """
        Calculates the final duration of a Part based on PRD Rules 1, 2, and 3.
        """
        def get_media_path(source: str) -> Path:
            p = Path(source)
            if p.exists() and p.is_file():
                return p
            p2 = project_dir / "media" / p.name
            if p2.exists() and p2.is_file():
                return p2
            return p

        # Rule 1 — Narration Exists
        if part.narration_text and part.narration_text.strip():
            if narration_audio_path and narration_audio_path.exists():
                return FFprobeUtils.get_duration(narration_audio_path)
            # Rough fallback estimate if audio not built yet (140 words per min = ~0.43s per word)
            words = part.narration_text.strip().split()
            return max(1.5, len(words) * 0.45)
            
        # Rule 2 — No Narration + Video Exists
        videos = []
        if part.media_a.type == MediaType.VIDEO and part.media_a.source:
            videos.append(part.media_a)
        if part.layout != "Single" and part.media_b and part.media_b.type == MediaType.VIDEO and part.media_b.source:
            videos.append(part.media_b)
            
        if videos:
            max_duration = 0.0
            for vid in videos:
                vid_path = get_media_path(vid.source)
                if vid_path.exists():
                    try:
                        orig_dur = FFprobeUtils.get_duration(vid_path)
                        trim_start = vid.trim_start or 0.0
                        trim_end = vid.trim_end if vid.trim_end is not None else orig_dur
                        duration = trim_end - trim_start
                        if duration <= 0:
                            duration = orig_dur - trim_start
                        max_duration = max(max_duration, duration)
                    except Exception:
                        pass
            if max_duration > 0:
                return max_duration

        # Rule 3 — No Narration + Images Only
        if part.duration is not None and part.duration > 0:
            return float(part.duration)
            
        # Default fallback
        return 3.0
