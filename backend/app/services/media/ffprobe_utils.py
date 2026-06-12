import subprocess
import json
from pathlib import Path
from typing import Optional

class FFprobeUtils:
    @staticmethod
    def get_duration(file_path: Path) -> float:
        """
        Get the duration of a media file (video or audio) in seconds using ffprobe.
        """
        if not file_path.exists():
            raise FileNotFoundError(f"Media file not found: {file_path}")

        cmd = [
            "ffprobe",
            "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(file_path)
        ]
        
        try:
            result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, check=True)
            duration_str = result.stdout.strip()
            if not duration_str or duration_str == "N/A":
                # Fallback to streams if format duration is missing
                cmd_streams = [
                    "ffprobe",
                    "-v", "error",
                    "-select_streams", "v:0", # Try video first
                    "-show_entries", "stream=duration",
                    "-of", "default=noprint_wrappers=1:nokey=1",
                    str(file_path)
                ]
                result2 = subprocess.run(cmd_streams, stdout=subprocess.PIPE, text=True, check=True)
                duration_str = result2.stdout.strip().split("\n")[0]
                
            return float(duration_str)
        except subprocess.CalledProcessError as e:
            raise RuntimeError(f"FFprobe failed to get duration for {file_path}: {e.stderr}")
        except ValueError:
            raise ValueError(f"Could not parse duration from ffprobe output for {file_path}")
