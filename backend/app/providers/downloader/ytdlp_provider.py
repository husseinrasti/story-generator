import yt_dlp
import uuid
from pathlib import Path
from typing import Optional

class YTDlpProvider:
    """Provider for downloading media from URLs (YouTube, X, Pinterest, etc.)."""
    
    @staticmethod
    def download(url: str, output_dir: Path, custom_filename: Optional[str] = None) -> Path:
        """
        Download media from a given URL using yt-dlp.
        Returns the path to the downloaded file.
        """
        if not custom_filename:
            custom_filename = str(uuid.uuid4())
            
        output_template = str(output_dir / f"{custom_filename}.%(ext)s")
        
        ydl_opts = {
            'outtmpl': output_template,
            'format': 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best',
            'merge_output_format': 'mp4',
            'noplaylist': True,
            'quiet': True,
            'no_warnings': True,
        }
        
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            # We use extract_info to get the final filename that was downloaded
            info = ydl.extract_info(url, download=True)
            filename = ydl.prepare_filename(info)
            # if format merge happens, yt-dlp usually renames .mp4, but we force mp4.
            # let's replace .webm or whatever with .mp4 just in case yt_dlp reports differently
            path = Path(filename)
            if not path.exists() and path.with_suffix('.mp4').exists():
                return path.with_suffix('.mp4')
            return path
