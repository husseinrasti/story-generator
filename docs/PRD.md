# PRD — Stroy Generator

## Product Overview

Desktop application for creating short-form videos (YouTube Shorts, TikTok, Instagram Reels) from images, videos, narration text, subtitles, and background music.

The entire workflow runs locally on the user's machine.

No cloud dependency is required for MVP.

The application should be simple, modern, fast, and optimized for content creators who want to generate short videos without using professional video editing software.

---

# Product Goals

Enable users to:

* Create short videos from images and videos
* Generate narration locally from text
* Automatically synchronize subtitles
* Add background music
* Apply basic motion effects
* Export high-quality MP4 videos
* Work completely offline

---

# Non Goals (MVP)

The following are explicitly out of scope:

* Multi-user support
* Cloud sync
* Database
* Timeline editing
* Drag-and-drop video editor
* Advanced subtitle customization
* AI image generation
* AI script generation
* More than 2 media items per Part
* Multiple audio tracks
* Collaboration features

---

# Core User

Content creator creating:

* Historical stories
* Documentary shorts
* News summaries
* Event recaps
* Viral storytelling videos

---

# Product Architecture

Frontend and Backend must be completely separated. you must use latest version of each libs and tools.

# Repository Structure

The project must be organized as a monorepo.

```text
story-generator/
│
├── docs/
│   ├── PRD.md
│   ├── Architecture.md
│   ├── UserFlows.md
│   ├── API.md
│   └── Decisions/
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── features/
│   │   │   ├── project/
│   │   │   ├── story-builder/
│   │   │   ├── audio/
│   │   │   ├── subtitles/
│   │   │   ├── preview/
│   │   │   └── export/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── store/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── public/
│   └── tests/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── services/
│   │   │   ├── project/
│   │   │   ├── downloader/
│   │   │   ├── media/
│   │   │   ├── rendering/
│   │   │   ├── subtitle/
│   │   │   ├── tts/
│   │   │   └── storage/
│   │   │
│   │   ├── providers/
│   │   │   ├── downloader/
│   │   │   ├── tts/
│   │   │   └── subtitle/
│   │   │
│   │   └── workers/
│   │
│   ├── tests/
│   └── scripts/
│
├── shared/
│   ├── schemas/
│   ├── contracts/
│   └── types/
│
├── sample-projects/
│
├── tools/
│   ├── ffmpeg/
│   ├── whisper/
│   └── kokoro/
│
├── .github/
│   └── workflows/
│
├── .gitignore
├── README.md
└── LICENSE
```

## Architecture Rules

* Frontend and Backend must be completely isolated.
* Communication must happen only through APIs/contracts.
* Shared models must live in the shared folder.
* Business logic must never exist in the frontend.
* FFmpeg, Whisper, Kokoro, and future AI integrations must be abstracted behind providers/services.
* The system must be plugin-friendly for future integrations.
* Every major feature must have its own feature module.

## Frontend

Technology:

* React
* TypeScript
* Tauri
* Tailwind
* ShadCN UI

Responsibilities:

* Project creation
* Part management
* Media selection
* Preview rendering
* Export settings
* User interactions

---

## Backend

Technology:

* Python
* FastAPI

Responsibilities:

* Project management
* Media processing
* Video trimming
* Subtitle generation
* Audio generation
* Rendering pipeline
* Download manager

---

## Media Processing

* FFmpeg

Used for:

* Video composition
* Audio mixing
* Video trimming
* Scaling
* Transitions
* Exporting

---

## Speech

### TTS

* Kokoro Local

### STT / Subtitle Alignment

* Whisper Local

---

## Downloader

Primary:

* yt-dlp

Architecture:

Provider-based

Providers:

* YouTube
* Pinterest
* X/Twitter
* Generic Direct URL

Future providers can be added without changing existing code.

---

# Storage

No database.

All projects stored locally.

Example:

Project/
├── project.json
├── media/
├── audio/
├── subtitles/
├── cache/
└── output/

---

# Project Model

Each project contains:

* Title
* Ratio
* Subtitle Style
* Audio Settings
* Parts

---

# Part Model

Each Part contains:

- Order
- Media A
- Optional Media B
- Layout
- Narration Text
- Motion Effect
- Duration Strategy

Duration Strategy:

Narration exists
→ Duration = Narration

No Narration
→ Duration field required

---

# Supported Media Layouts

## Single Media

* Image
* Video

---

## Dual Media

Supported combinations:

* Image + Image
* Image + Video
* Video + Image
* Video + Video

---

Layout options:

* Media A Top
* Media B Top

Split vertically.

No collage support in MVP.

---

# Video Support

Users can:

* Upload video
* Download video
* Trim video

Trim controls:

* Start Time
* End Time

Preview required.

All videos must be muted before rendering.

Original audio is never used.

---

# Step Flow

## Step 1 — Story Builder

Main project creation page.

User creates Parts sequentially.

Each Part contains:

### Media

Option A:

Upload from computer

Option B:

Download from URL

---

### Narration

Optional.

User may leave narration empty.

---

### Motion

Options:

* Auto
* None
* Zoom In
* Zoom Out
* Pan Left
* Pan Right

---

### Mini Preview

Each Part has a lightweight preview.

---

### Reordering

User can:

* Move Up
* Move Down

No timeline.

Final video follows Part order.

---

# Step 2 — Audio

Conditional screen.

If no narration exists in any Part:

Skip narration settings.

---

## Narration

Engine:

Kokoro

Settings:

* Voice Preset
* Speed

Voice Presets:

* Documentary
* News
* Storytelling
* Dramatic
* Casual

---

## Background Music

Options:

* None
* Upload Music

Supported:

* MP3
* WAV

---

## Audio Mixing

If narration exists:

* Background music volume automatically reduced

If narration does not exist:

* Music plays normally

---

# Step 3 — Subtitle Style

Enable / Disable subtitles.

Styles:

* Documentary
* Viral
* News
* Minimal
* Podcast

No custom styling in MVP.

User selects one style for entire project.

---

# Step 4 — Preview & Export

Final preview page.

---

## Ratio Presets

YouTube Shorts

* 9:16

TikTok

* 9:16

Instagram Reels

* 9:16

YouTube Landscape

* 16:9

Square

* 1:1

---

## Output Quality

* Fast
* Balanced
* Best

---

## FPS

* 30
* 60

---

## Format

* MP4 only

---

 # Part Duration Rules

Each Part has a final duration.

## Rule 1 — Narration Exists

If narration exists:

Part Duration = Narration Duration

Example:

Narration = 8 sec

Result:

Part Duration = 8 sec

---

If media duration is longer than Part Duration:

Media is automatically trimmed.

Example:

Video = 15 sec
Narration = 8 sec

Result:

Video Trim = 0-8 sec

---

If media duration is shorter than Part Duration:

Last frame is frozen until Part Duration is reached.

Example:

Video = 4 sec
Narration = 8 sec

Result:

0-4 sec = video
4-8 sec = loop video (from start)

---

## Rule 2 — No Narration + Video Exists

If narration is empty and the Part contains at least one video:

Part Duration = Video Duration

If the video was trimmed by the user:

Part Duration = Trimmed Video Duration

Examples:

Video = 12 sec

Result:

Part Duration = 12 sec

---

Video Original = 30 sec
Trim Start = 5 sec
Trim End = 15 sec

Result:

Part Duration = 10 sec

---

## Rule 3 — No Narration + Images Only

If narration is empty and the Part contains only images:

User must provide duration manually.

Example:

Duration = 5 sec

Result:

Part Duration = 5 sec

Default value:

3 sec

---

# Subtitle Generation

Pipeline:

Narration Text
→ Kokoro
→ Generated Audio
→ Whisper Alignment
→ Subtitle Timing
→ Final Video

Subtitles are synchronized automatically.

---

# Rendering Pipeline

1. Validate project
2. Download media if needed
3. Generate narration
4. Calculate Part Duration
5. Generate subtitle timings
6. Apply media trimming
7. Apply freeze-frame extension
8. Process motion effects
9. Scale to target ratio
10. Mix audio
11. Render scenes
12. Merge scenes
13. Export MP4

---

# Performance Requirements

Application must support:

* 1080x1920 export
* Videos up to 5 minutes
* At least 50 Parts
* Local rendering

---

# UI Principles

Design style:

* Minimal
* Modern
* Fast
* Creator-focused

Avoid:

* Complex editors
* Professional editing interfaces
* Excessive settings

Goal:

Generate a short video in less than 5 minutes.

---

# Future Roadmap

Version 1.1

* Emotion tags
* Advanced voice control
* Additional subtitle styles

Version 1.2

* Additional motion effects
* Additional transitions

Version 1.3

* Instagram provider
* TikTok provider
* Reddit provider

Version 2.0

* AI script generation
* AI media search
* AI scene suggestions

---

# Development Process

Git is mandatory.

Development must be incremental.

Each feature must be committed separately.

Use Conventional Commits.

Examples:

feat(project): create project structure

feat(media): add image upload

feat(media): add video trimming

feat(tts): integrate kokoro

feat(subtitle): generate subtitle timings

feat(render): implement ffmpeg renderer

fix(audio): resolve volume mixing issue

refactor(project): simplify project model

docs(prd): update export requirements

test(render): add renderer tests
