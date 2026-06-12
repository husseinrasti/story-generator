from fastapi import FastAPI, BackgroundTasks, HTTPException, Query, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
import uuid
import os
import threading
import time
from pathlib import Path
from typing import List, Optional

# Prepend ffmpeg-full to PATH if installed (to support libass / subtitles filter)
ffmpeg_full_path = "/opt/homebrew/opt/ffmpeg-full/bin"
if os.path.exists(ffmpeg_full_path):
    os.environ["PATH"] = ffmpeg_full_path + os.path.pathsep + os.environ["PATH"]

from app.models.project import Project
from app.services.storage.manager import StorageManager
from app.services.media.handler import MediaHandler
from app.services.rendering.engine import RenderingEngine

app = FastAPI(title="Story Generator API", version="1.0.0")

# Enable CORS for the local React application
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Tauri and local dev servers run on different origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for rendering job statuses
render_jobs = {}

class MediaDownloadRequest(BaseModel):
    project_id: str
    url: str

def run_rendering(job_id: str, project_id: str):
    try:
        # Load project status
        project = StorageManager.load_project(project_id)
        if not project:
            render_jobs[job_id] = {
                "status": "failed",
                "progress": 0.0,
                "error": "Project not found"
            }
            return

        render_jobs[job_id]["status"] = "processing"
        render_jobs[job_id]["progress"] = 10.0

        # Background thread to increment progress during render simulation
        stop_event = threading.Event()
        def progress_simulator():
            p = 10.0
            while not stop_event.is_set() and p < 90.0:
                time.sleep(1.5)
                p += 5.0
                if p > 90.0:
                    p = 90.0
                if not stop_event.is_set():
                    render_jobs[job_id]["progress"] = p

        sim_thread = threading.Thread(target=progress_simulator)
        sim_thread.start()

        # Orchestrate rendering
        final_video_path = RenderingEngine.render_project(project)

        stop_event.set()
        sim_thread.join()

        render_jobs[job_id]["status"] = "completed"
        render_jobs[job_id]["progress"] = 100.0
        render_jobs[job_id]["download_url"] = f"http://localhost:8000/api/v1/render/output/{job_id}"
        render_jobs[job_id]["output_path"] = str(final_video_path)

    except Exception as e:
        import traceback
        traceback.print_exc()
        render_jobs[job_id]["status"] = "failed"
        render_jobs[job_id]["progress"] = 0.0
        render_jobs[job_id]["error"] = str(e)

@app.get("/health")
def health_check():
    return {"status": "ok", "message": "Backend is running"}

# --- Project Routes ---

@app.get("/api/v1/projects", response_model=List[Project])
def list_projects():
    return StorageManager.list_projects()

@app.post("/api/v1/projects", response_model=Project)
def save_project(project: Project):
    StorageManager.save_project(project)
    return project

@app.get("/api/v1/projects/{project_id}", response_model=Project)
def get_project(project_id: str):
    project = StorageManager.load_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@app.delete("/api/v1/projects/{project_id}")
def delete_project(project_id: str):
    success = StorageManager.delete_project(project_id)
    if not success:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"status": "success"}

# --- Media Routes ---

@app.post("/api/v1/media/download")
def download_media(req: MediaDownloadRequest):
    try:
        # Initialize directory structures first
        project_dir = StorageManager.init_project_structure(req.project_id)
        project_media_dir = project_dir / "media"
        
        # Download file
        downloaded_file = MediaHandler.download_media(req.url, project_media_dir)
        media_type = MediaHandler.determine_media_type(downloaded_file)
        
        # Determine duration if it's a video or audio file
        duration = None
        if media_type.value in ["Video", "Audio"]:
            try:
                from app.services.media.ffprobe_utils import FFprobeUtils
                duration = FFprobeUtils.get_duration(downloaded_file)
            except Exception:
                pass
        
        return {
            "source": str(downloaded_file),
            "type": media_type.value,
            "duration": duration
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/media/upload")
async def upload_media(
    project_id: str = Form(...),
    file: UploadFile = File(...)
):
    try:
        project_dir = StorageManager.init_project_structure(project_id)
        project_media_dir = project_dir / "media"
        
        # Save file locally
        file_path = project_media_dir / file.filename
        with open(file_path, "wb") as f:
            f.write(await file.read())
            
        # Determine media type automatically
        media_type = MediaHandler.determine_media_type(file_path)
        
        # Extract duration if it's a video or audio file
        duration = None
        if media_type.value in ["Video", "Audio"]:
            try:
                from app.services.media.ffprobe_utils import FFprobeUtils
                duration = FFprobeUtils.get_duration(file_path)
            except Exception:
                pass
                
        return {
            "source": str(file_path),
            "type": media_type.value,
            "duration": duration
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/v1/media/file")
def get_media_file(path: str = Query(...)):
    p = Path(path)
    if not p.exists() or not p.is_file():
        raise HTTPException(status_code=404, detail="File not found")
        
    import mimetypes
    mime, _ = mimetypes.guess_type(str(p))
    if not mime:
        mime = "application/octet-stream"
        
    return FileResponse(p, media_type=mime)

import hashlib
def get_part_preview_hash(project, part) -> str:
    hasher = hashlib.md5()
    hasher.update(project.ratio.value.encode('utf-8'))
    hasher.update(project.subtitle_style.value.encode('utf-8'))
    
    if project.audio_settings.bg_music:
        hasher.update(project.audio_settings.bg_music.path.encode('utf-8'))
        hasher.update(str(project.audio_settings.bg_music.volume).encode('utf-8'))
        
    hasher.update(project.audio_settings.voice_preset.value.encode('utf-8'))
    hasher.update(str(project.audio_settings.speed).encode('utf-8'))
    
    hasher.update(part.layout.value.encode('utf-8'))
    hasher.update((part.narration_text or "").encode('utf-8'))
    hasher.update(part.motion_effect.value.encode('utf-8'))
    hasher.update(str(part.duration or "").encode('utf-8'))
    
    hasher.update(part.media_a.type.value.encode('utf-8'))
    hasher.update(part.media_a.source.encode('utf-8'))
    hasher.update(str(part.media_a.trim_start or "").encode('utf-8'))
    hasher.update(str(part.media_a.trim_end or "").encode('utf-8'))
    
    if part.media_b:
        hasher.update(part.media_b.type.value.encode('utf-8'))
        hasher.update(part.media_b.source.encode('utf-8'))
        hasher.update(str(part.media_b.trim_start or "").encode('utf-8'))
        hasher.update(str(part.media_b.trim_end or "").encode('utf-8'))
        
    return hasher.hexdigest()

@app.get("/api/v1/projects/{project_id}/parts/{part_id}/preview")
def get_part_preview(project_id: str, part_id: str):
    project = StorageManager.load_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    part = next((p for p in project.parts if p.id == part_id), None)
    if not part:
        raise HTTPException(status_code=404, detail="Part not found")
        
    project_dir = StorageManager._get_project_dir(project.id)
    StorageManager.init_project_structure(project.id)
    
    preview_hash = get_part_preview_hash(project, part)
    preview_out = project_dir / "cache" / f"preview_{part.id}_{preview_hash}.mp4"
    
    if preview_out.exists():
        return FileResponse(preview_out, media_type="video/mp4")
        
    try:
        # Generate TTS audio if narration text exists
        narration_path = None
        if part.narration_text and part.narration_text.strip():
            n_filename = project_dir / "audio" / f"part_{part.id}.wav"
            from app.providers.tts.kokoro_provider import KokoroTTSProvider
            narration_path = KokoroTTSProvider.generate_audio(
                text=part.narration_text,
                preset=project.audio_settings.voice_preset,
                speed=project.audio_settings.speed,
                output_path=n_filename
            )
            
            # Generate subtitles
            from app.providers.subtitle.whisper_provider import WhisperProvider
            WhisperProvider.generate_subtitles(narration_path, project_dir / "subtitles")
            
        # Calculate Part Duration
        from app.services.rendering.duration_calculator import DurationCalculator
        part_duration = DurationCalculator.calculate_part_duration(part, project_dir, narration_path)
        
        # Process Media (Generate video segment)
        from app.services.rendering.ffmpeg_pipeline import FFmpegPipeline
        temp_video = project_dir / "cache" / f"preview_temp_{part.id}.mp4"
        
        FFmpegPipeline.process_media(
            part=part,
            project_dir=project_dir,
            output_path=temp_video,
            target_ratio=project.ratio,
            duration=part_duration
        )
        
        # Generate subtitles ASS if style is not None
        from app.services.rendering.engine import generate_ass_file
        ass_path = project_dir / "cache" / f"preview_temp_{part.id}.ass"
        has_subs = generate_ass_file(project, project_dir / "subtitles", ass_path, {part.id: 0.0})
        
        # Mix Audio & burn subtitles
        bg_music_path = None
        if project.audio_settings.bg_music and project.audio_settings.bg_music.path:
            p = Path(project.audio_settings.bg_music.path)
            if p.exists() and p.is_file():
                bg_music_path = p
            else:
                p2 = project_dir / "media" / p.name
                if p2.exists() and p2.is_file():
                    bg_music_path = p2
                    
        narration_paths = [(0.0, narration_path)] if narration_path else []
        
        FFmpegPipeline.mix_audio(
            video_path=temp_video,
            bg_music_path=bg_music_path,
            narration_paths=narration_paths,
            output_path=preview_out,
            ass_subtitle_path=ass_path if has_subs else None
        )
        
        # Clean up temp files
        temp_video.unlink(missing_ok=True)
        ass_path.unlink(missing_ok=True)
        
        return FileResponse(preview_out, media_type="video/mp4")
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# --- Render Routes ---

@app.post("/api/v1/render/{project_id}")
def start_render(project_id: str, background_tasks: BackgroundTasks):
    project = StorageManager.load_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    job_id = str(uuid.uuid4())
    render_jobs[job_id] = {
        "job_id": job_id,
        "status": "started",
        "progress": 0.0
    }

    background_tasks.add_task(run_rendering, job_id, project_id)
    return {"job_id": job_id, "status": "started"}

@app.get("/api/v1/render/status/{job_id}")
def get_render_status(job_id: str):
    if job_id not in render_jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    job = render_jobs[job_id]
    return {
        "status": job["status"],
        "progress": job["progress"],
        "download_url": job.get("download_url"),
        "error": job.get("error")
    }

@app.get("/api/v1/render/output/{job_id}")
def get_render_output(job_id: str):
    if job_id not in render_jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    job = render_jobs[job_id]
    if job["status"] != "completed" or "output_path" not in job:
        raise HTTPException(status_code=400, detail="Video is not ready or failed to render")
    
    file_path = Path(job["output_path"])
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Rendered file not found on disk")
        
    return FileResponse(
        path=file_path,
        media_type="video/mp4",
        filename=file_path.name
    )

