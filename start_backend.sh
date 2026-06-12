#!/bin/bash
export PATH="/opt/homebrew/opt/ffmpeg-full/bin:$PATH"
echo "Starting Story Generator Backend on http://localhost:8000..."
cd backend
# Attempt to activate venv if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
fi
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

