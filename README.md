# Story Generator (Offline-First Video Pipeline)

A desktop application for creating short-form videos from images, videos, narration text, subtitles, and background music. The entire workflow runs locally, utilizing FFmpeg for rendering and local AI tools for speech processing.

## Architecture
This is a monorepo application containing:
- **Backend**: FastAPI, Python 3, FFmpeg, yt-dlp, Whisper, Kokoro.
- **Frontend**: React, TypeScript, Tauri, TailwindCSS, Shadcn UI, Zustand.

## Getting Started

### 1. Prerequisites
Ensure you have the following installed on your machine:
- Node.js & npm (for the frontend)
- Python 3.10+ (for the backend)
- FFmpeg (must be installed and available in your system PATH)

### 2. Setup
Run the following setup steps once:
```bash
# Setup Backend
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cd ..

# Setup Frontend
cd frontend
npm install
cd ..
```

### 3. Running the Application
We have provided convenient bash scripts in the root directory:

- To start everything together: `./start_all.sh`
- To start just the backend: `./start_backend.sh`
- To start just the frontend: `./start_frontend.sh`

Once started, open `http://localhost:5173` in your browser.
