# Implementation Plan — Story Generator

## Phase 1: Project Setup & Monorepo Initialization
- **Goals:** Set up the monorepo structure outlined in the Architecture rules.
- **Tasks:**
  - Initialize `frontend`, `backend`, `shared`, `tools`, `sample-projects` directories.
  - Set up Python FastAPI backend with linting/formatting.
  - Set up React + Tauri + TypeScript frontend with Tailwind and Shadcn UI.
  - Configure `.gitignore` and README.
- **Dependencies:** None

## Phase 2: Core Data Models & Contracts
- **Goals:** Establish the communication layer and shared models.
- **Tasks:**
  - Define shared JSON schemas in `shared/schemas/` (Project, Part, Layout, Settings).
  - Define API contracts in `shared/contracts/`.
- **Dependencies:** Phase 1

## Phase 3: Backend Core Services (Media & Storage)
- **Goals:** Implement local storage and basic media acquisition.
- **Tasks:**
  - Build local storage manager (Project/ folder structure).
  - Integrate `yt-dlp` provider for downloading videos (YouTube, X, Pinterest, etc.).
  - Build media validation and basic local file handling.
- **Dependencies:** Phase 2

## Phase 4: Backend Speech & Subtitle Services
- **Goals:** Integrate local AI tools for narration and transcription.
- **Tasks:**
  - Wrap Kokoro Local for Text-to-Speech (TTS).
  - Wrap Whisper Local for Speech-to-Text (STT) and subtitle alignment.
- **Dependencies:** Phase 3

## Phase 5: Backend Rendering Pipeline
- **Goals:** Implement the full automated video generation pipeline using FFmpeg.
- **Tasks:**
  - Build duration calculation logic (Rule 1, 2, 3).
  - Implement video trimming, freeze-frame, scaling, and motion effects.
  - Mix audio (background music + narration).
  - Render scenes and export to high-quality MP4.
- **Dependencies:** Phase 4

## Phase 6: Frontend Core & State
- **Goals:** Setup the foundational React application state.
- **Tasks:**
  - Configure frontend state store.
  - Build project creation and save/load logic interacting with Backend.
- **Dependencies:** Phase 2

## Phase 7: Frontend UI — Story Builder
- **Goals:** Implement Step 1 of the user flow.
- **Tasks:**
  - UI for Part management (add, delete, reorder).
  - Layout options (Single/Dual media, splits).
  - Media upload and URL downloader UI.
  - Narration text inputs and motion effect selectors.
- **Dependencies:** Phase 6

## Phase 8: Frontend UI — Audio & Subtitles
- **Goals:** Implement Steps 2 and 3 of the user flow.
- **Tasks:**
  - Audio settings UI (Voice preset, speed, bg music upload).
  - Subtitle styling UI (Documentary, Viral, etc.).
- **Dependencies:** Phase 7

## Phase 9: Frontend UI — Preview & Export Integration
- **Goals:** Implement Step 4 of the user flow.
- **Tasks:**
  - Aspect ratio and quality presets UI.
  - Export progress bar UI.
  - Connect export action to Backend rendering pipeline.
- **Dependencies:** Phase 5, Phase 8

## Phase 10: Polish & Testing
- **Goals:** Finalize the MVP.
- **Tasks:**
  - End-to-end testing of local pipeline.
  - UI/UX polish (modern, minimal, fast).
  - Bug fixes.
- **Dependencies:** Phase 9
