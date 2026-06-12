import os
import mimetypes
from pathlib import Path
from app.models.project import MediaType
from app.providers.downloader.ytdlp_provider import YTDlpProvider

class MediaHandler:
    @staticmethod
    def is_valid_image(file_path: Path) -> bool:
        mime, _ = mimetypes.guess_type(str(file_path))
        return mime is not None and mime.startswith("image/")
        
    @staticmethod
    def is_valid_video(file_path: Path) -> bool:
        mime, _ = mimetypes.guess_type(str(file_path))
        return mime is not None and mime.startswith("video/")
        
    @staticmethod
    def determine_media_type(file_path: Path) -> MediaType:
        import subprocess
        import json
        
        # 1. Guess by extension/mime type first
        mime, _ = mimetypes.guess_type(str(file_path))
        if mime:
            if mime.startswith("image/"):
                return MediaType.IMAGE
            if mime.startswith("video/"):
                return MediaType.VIDEO
            if mime.startswith("audio/"):
                return MediaType.AUDIO
                
        # 2. Run ffprobe to check streams and codec types
        try:
            cmd = [
                "ffprobe",
                "-v", "error",
                "-show_entries", "stream=codec_type,codec_name",
                "-of", "json",
                str(file_path)
            ]
            result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, check=True)
            info = json.loads(result.stdout)
            streams = info.get("streams", [])
            
            video_streams = [s for s in streams if s.get("codec_type") == "video"]
            audio_streams = [s for s in streams if s.get("codec_type") == "audio"]
            
            if video_streams:
                codec = video_streams[0].get("codec_name", "").lower()
                # Image formats processed by ffprobe can show video stream with jpeg/png/webp codec
                if codec in ["png", "mjpeg", "jpeg", "jpg", "webp", "bmp", "tiff", "gif"]:
                    if not audio_streams:
                        # Double-check duration
                        try:
                            from app.services.media.ffprobe_utils import FFprobeUtils
                            dur = FFprobeUtils.get_duration(file_path)
                            if dur <= 0:
                                return MediaType.IMAGE
                        except Exception:
                            return MediaType.IMAGE
                return MediaType.VIDEO
            elif audio_streams:
                return MediaType.AUDIO
        except Exception:
            pass
            
        # 3. Last fallback: common extensions
        ext = file_path.suffix.lower()
        if ext in [".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tiff", ".svg"]:
            return MediaType.IMAGE
        if ext in [".mp4", ".mov", ".avi", ".webm", ".mkv", ".m4v"]:
            return MediaType.VIDEO
        if ext in [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".wma"]:
            return MediaType.AUDIO
            
        raise ValueError(f"Could not determine media type for file: {file_path}")

    @staticmethod
    def import_local_file(source_path: str, project_media_dir: Path) -> Path:
        """
        Copy a local file into the project's media directory.
        """
        import shutil
        src = Path(source_path)
        if not src.exists():
            raise FileNotFoundError(f"Source file not found: {source_path}")
            
        dst = project_media_dir / src.name
        # If it's already there, just return it
        if src.absolute() == dst.absolute():
            return dst
            
        shutil.copy2(src, dst)
        return dst

    @staticmethod
    def download_media(url: str, project_media_dir: Path) -> Path:
        """
        Download media from a URL into the project's media directory.
        """
        return YTDlpProvider.download(url, project_media_dir)
