# Story Generator

A desktop application for creating short-form videos from images, videos, narration text, subtitles, and background music. The entire workflow runs locally.

## Project Structure

This is a monorepo containing:
- `frontend/`: React + Tauri + TypeScript application (User Interface)
- `backend/`: Python FastAPI (Media processing, rendering pipeline)
- `shared/`: Shared schemas, contracts, and types
- `tools/`: Wrapped external dependencies (FFmpeg, Whisper, Kokoro)
- `sample-projects/`: Example outputs and test cases

## Setup

### Frontend
```bash
cd frontend
npm install
npm run tauri dev
```

### Backend
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
