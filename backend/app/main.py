from fastapi import FastAPI, BackgroundTasks, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
import uuid
import os
import threading
import time
from pathlib import Path
from typing import List, Optional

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
        
        # Return path relative to the root/media or absolute, let's return absolute path as source
        return {
            "source": str(downloaded_file),
            "type": media_type.value
        }
    except Exception as e:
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

