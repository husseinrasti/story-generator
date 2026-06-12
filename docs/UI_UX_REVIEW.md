# UI/UX Review — Short Video Generator

This document audits the current project implementation against the Product Requirements Document (PRD) and details gaps, layout limitations, navigation errors, and visual details.

---

## 1. What Currently Exists

### Frontend (React/Vite/Tauri)
- **Wizard Flow:** A linear step-based workflow implemented in `StoryBuilder.tsx` containing step indicators.
- **Story Builder:** Centered vertically-stacked list of part cards with reordering actions (up/down) and a large inviting empty state.
- **Part Editor:** Vertical layout in `PartEditorStep.tsx` containing fields for media type (Image/Video), source path/URL with a downloader trigger, narration text script, fallback duration input, and a simple video preview card.
- **Audio Settings:** Stacked configuration cards for Kokoro voice preset selection, speaking speed slider, background music file path, volume mixer, and sample synthesising preview.
- **Subtitle Styles:** Selection cards for Documentary, News, Minimal, Podcast, and Viral styles with an aspect-video simulated caption preview player.
- **Export Panel:** Quality presets, framerate selectors, estimated duration, rendering progress bars, download links, and error cards.
- **Projects Toolbar:** Borderless project title editor, a "Projects" dialog loading saved project profiles, and a "New Project" button.

### Backend (Python/FastAPI)
- FastAPI server in `backend/app/main.py` serving CORS middleware, health checks, projects load/save/delete/list CRUD methods, yt-dlp media downloader helper, and background rendering jobs with progress tracking.
- Audio synthesis provider wrapping Kokoro, speech alignment wrapping Whisper, media duration calculators, and video/audio mixing pipelines via FFmpeg wrappers.

---

## 2. Gaps & Missing Requirements (PRD Audit)

### Dual Media Split & Layouts
- **PRD Specification (Dual Media):** Section `# Supported Media Layouts` explicitly outlines support for "Dual Media" combinations (Image + Image, Image + Video, Video + Image, Video + Video) split vertically, with layout options "Media A Top" or "Media B Top".
- **Current Gaps:** The current editor UI does NOT support adding a secondary media file ("Media B"). There are no visual toggle buttons for choosing split layouts or configuring split ratios.

### Video Trimming Controls
- **PRD Specification (Video Support):** Section `# Video Support` states "Users can: Upload video, Download video, Trim video. Trim controls: Start Time, End Time. Preview required."
- **Current Gaps:** The editor lacks numeric inputs or visual sliders for configuring `trim_start` and `trim_end` on video sources.

### Conditional Audio Step
- **PRD Specification (Step 2 — Audio):** Section `# Step 2 — Audio` states "Conditional screen. If no narration exists in any Part: Skip narration settings."
- **Current Gaps:** The current UI workflow automatically routes the user to Step 2 (Audio Settings) regardless of whether any story parts contain narration text scripts, presenting redundant configurations.

---

## 3. UI/UX, Navigation & Visual Audits

### Navigation Problems
- **Sequential Locking:** The step indicator does not lock or guide navigation. Users can click step tabs (e.g. "Export") before adding any story parts or media, which triggers rendering errors.
- **Sub-editor Context:** The Part Editor completely overrides the story parts list. When editing, there is no quick-nav mini map or sidebar showing surrounding parts; the user must go "Back" to re-orient.
- **Missing Navigation Actions:** The Audio and Subtitles screens lack prominent "Next/Continue" primary action buttons, relying solely on clicking the top step indicator.

### Visual Design Problems
- **Inconsistent Padding & Grids:** Some components use tight cards while others take up generous spacing, causing jumps when moving from Story Builder to Audio/Subtitle pages.
- **Visual hierarchy:** The typography weights are uniform, which conflicts with the requested Notion/Linear aesthetic which uses bold contrast and readable labels.
- **Form Controls Clutter:** Dropdowns and inputs are basic system styles without micro-animations or modern borders.

### Desktop-First vs. Web-First Stack
- **Next.js Conversion:** The current code lives in a single-page Vite application bundled inside Tauri. Web-First applications require:
  - Next.js server-side loading logic.
  - Form validation with server actions or standard REST.
  - Clean API routes.
  - Adaptive viewports optimized for mobile and desktop web browsers instead of locked Tauri window proportions.
