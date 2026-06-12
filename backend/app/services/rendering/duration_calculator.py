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
        # Rule 1 — Narration Exists
        if part.narration_text and narration_audio_path and narration_audio_path.exists():
            return FFprobeUtils.get_duration(narration_audio_path)
            
        # Rule 2 — No Narration + Video Exists
        # Check if media_a or media_b is a video
        videos = []
        if part.media_a.type == MediaType.VIDEO:
            videos.append(part.media_a)
        if part.media_b and part.media_b.type == MediaType.VIDEO:
            videos.append(part.media_b)
            
        if videos:
            # For simplicity, if there are multiple videos and no narration, 
            # we take the max duration among the trimmed videos.
            max_duration = 0.0
            for vid in videos:
                vid_path = project_dir / "media" / Path(vid.source).name
                if vid_path.exists():
                    if vid.trim_start is not None and vid.trim_end is not None:
                        duration = vid.trim_end - vid.trim_start
                    else:
                        duration = FFprobeUtils.get_duration(vid_path)
                    max_duration = max(max_duration, duration)
            if max_duration > 0:
                return max_duration

        # Rule 3 — No Narration + Images Only
        if part.duration is not None and part.duration > 0:
            return float(part.duration)
            
        # Default fallback
        return 3.0
