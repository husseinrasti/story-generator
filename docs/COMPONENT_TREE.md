# Component Tree — Next.js Web-First Redesign

This document details the React component structure, tree hierarchy, and component responsibilities for the Web-First Next.js frontend application.

---

## 1. Visual Hierarchy Tree

```text
AppLayout (app/layout.tsx)
 └── StoryGeneratorApp (app/page.tsx - State Orchestrator)
      ├── AppHeader (Toolbar)
      │    ├── ProjectSelectorDialog (Modal list)
      │    └── TitleInput (Editable borderless field)
      ├── StepIndicator (Linear horizontal step navigation bar)
      └── MainContentArea (Centered max-w-xl wrapper)
           │
           ├── StoryBuilderStep (Step 1 View - Parts Manager)
           │    ├── EmptyStoryState (Centered inviting message card)
           │    └── PartCardList (Vertical stack)
           │         └── PartCard (Displays meta, edit & delete buttons)
           │
           ├── PartEditorForm (Step 1 Sub-View - Focused single-part configuration)
           │    ├── MediaSelector (Type & URL field + split layout toggles)
           │    │    └── MediaDownloader (Triggers local backend yt-dlp)
           │    ├── VideoTrimSliders (Start/End numeric duration limits)
           │    ├── SpeechScriptEditor (Narration text field)
           │    ├── DurationInput (Fallback scene length if static image)
           │    ├── CameraMotionSelector (Zoom/Pan effect dropdown)
           │    └── VideoSegmentPreview (Media frame preview placeholder)
           │
           ├── AudioStep (Step 2 View - Voice & Sound mix settings)
           │    ├── VoicePresetCard (TTS preset voice and speed sliders)
           │    ├── BackgroundMusicCard (Track path and volume slider controls)
           │    └── AudioMixPreview (Plays mixed local sample)
           │
           ├── SubtitlesStep (Step 3 View - Style presets)
           │    ├── MockVideoPlayer (Live mockup overlay container showing style text)
           │    └── SubtitleStyleCard (Documentary, Viral, News, Minimal presets selection)
           │
           └── ExportStep (Step 4 View - Final build)
                ├── ExportPreviewFrame (Muted clapperboard frame showing aspect ratio)
                ├── ExportConfigCard (Ratio, FPS, Resolution settings)
                ├── RenderProgressBar (FastAPI background rendering status display)
                ├── ExportSuccessCard (Download link for MP4 file)
                └── ExportErrorCard (Troubleshooting guidelines)
```

---

## 2. Component Responsibilities

### State Orchestrator
- **StoryGeneratorApp:**
  - Manages active navigation step `step: 1 | 2 | 3 | 4`.
  - Manages nested editing state `editingPartId: string | null` (inside Step 1).
  - Listens to Zustand store updates and coordinates automatic project auto-saving triggers.

### Layout Shells
- **AppHeader:**
  - Standardizes the horizontal top menu.
  - Displays Projects dropdown triggers and editable title parameters.
- **StepIndicator:**
  - Maps out current step progression.
  - Validates stage fields before allowing transitions (e.g. locks Step 2/3/4 if no parts have been added to Step 1).

### Step 1 Components (Parts & Editor)
- **PartCard:**
  - Visual card representing a scene part.
  - Handles drag/reorder indicators and deletion notifications.
- **PartEditorForm:**
  - Completely overrides the builder parts list for editing focus.
  - Provides a single-column layout containing dedicated sub-sections for Media, Trimming, Narration, Motion, and Preview.
- **MediaDownloader:**
  - Triggers backend downloading and handles loading indicators.
  - Automatically updates part media state with local file references.

### Step 2 Components (Sound)
- **VoicePresetCard:**
  - Connects to TTS configuration variables in project audio settings.
- **BackgroundMusicCard:**
  - Standardizes music paths and volumes.
  - Toggles volume sliders conditionally based on the existence of background music tracks.

### Step 3 Components (Captions)
- **MockVideoPlayer:**
  - Visual player mockup mapping styling properties in real-time.
  - Overlays a caption text applying font settings matching Documentary, News, Minimal, Podcast, or Viral styles.

### Step 4 Components (Exporting)
- **ExportPreviewFrame:**
  - Fits dynamic frames mapping exactly to `9:16`, `16:9`, or `1:1` formats.
- **RenderProgressBar:**
  - Orchestrates uvicorn rendering pipeline API polling triggers.
  - Maps completion percentages directly onto UI progress components.
