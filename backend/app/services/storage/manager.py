import os
import json
from pathlib import Path
from typing import Optional
from app.models.project import Project

# Assuming projects are stored in the user's home directory or a dedicated local folder.
# For simplicity, we'll store them in a "projects" directory at the root of the backend for now,
# but it could be configurable.
PROJECTS_ROOT = Path("projects")

class StorageManager:
    @staticmethod
    def _get_project_dir(project_id: str) -> Path:
        return PROJECTS_ROOT / project_id

    @staticmethod
    def init_project_structure(project_id: str) -> Path:
        """Create the necessary folder structure for a new project."""
        project_dir = StorageManager._get_project_dir(project_id)
        
        directories = [
            "media",
            "audio",
            "subtitles",
            "cache",
            "output"
        ]
        
        for d in directories:
            (project_dir / d).mkdir(parents=True, exist_ok=True)
            
        return project_dir

    @staticmethod
    def save_project(project: Project) -> None:
        """Serialize and save the project state to project.json."""
        project_dir = StorageManager.init_project_structure(project.id)
        project_file = project_dir / "project.json"
        
        with open(project_file, "w", encoding="utf-8") as f:
            f.write(project.model_dump_json(indent=2))

    @staticmethod
    def load_project(project_id: str) -> Optional[Project]:
        """Load project from project.json."""
        project_file = StorageManager._get_project_dir(project_id) / "project.json"
        if not project_file.exists():
            return None
            
        with open(project_file, "r", encoding="utf-8") as f:
            data = json.load(f)
            return Project(**data)

    @staticmethod
    def list_projects() -> list[Project]:
        """List all available projects."""
        if not PROJECTS_ROOT.exists():
            return []
            
        projects = []
        for item in PROJECTS_ROOT.iterdir():
            if item.is_dir():
                proj = StorageManager.load_project(item.name)
                if proj:
                    projects.append(proj)
        return projects
        
    @staticmethod
    def delete_project(project_id: str) -> bool:
        """Delete a project and all its contents."""
        import shutil
        project_dir = StorageManager._get_project_dir(project_id)
        if project_dir.exists():
            shutil.rmtree(project_dir)
            return True
        return False
