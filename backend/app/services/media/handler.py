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
        if MediaHandler.is_valid_image(file_path):
            return MediaType.IMAGE
        if MediaHandler.is_valid_video(file_path):
            return MediaType.VIDEO
        raise ValueError(f"Unsupported media type for file: {file_path}")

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
