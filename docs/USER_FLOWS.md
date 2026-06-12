# User Flows — Short Video Generator

This document outlines the step-by-step user flows, state modifications, and interface transitions for all core user journeys inside the Next.js Web-First interface.

---

## 1. Create Project
- **Trigger:** User clicks "+ New Project" button on the top toolbar.
- **Actions:**
  1. Frontend store triggers `initNewProject()` command.
  2. A default project template is populated in the state:
     - `title`: "Untitled Story"
     - `parts`: Empty array `[]`
     - `ratio`: "9:16"
     - `subtitle_style`: "Documentary"
     - `audio_settings`: default voice preset and speed.
  3. Active navigation step is reset to Step `1` (Story Builder).
  4. Editing state `editingPartId` is reset to `null`.
  5. Save API is called to record the project in the local backend directory.
- **UI Update:** Screen refreshes to Step 1 showing the empty state placeholder. Editable title input flashes "Untitled Story".

---

## 2. Add Part
- **Trigger:** User clicks "+ Add Scene Part" or "+ Add Part" button.
- **Actions:**
  1. New `Part` object is created with a unique UUID:
     - `id`: Random UUID
     - `order`: Length of existing parts list
     - `media_a`: `{ type: 'Image', source: '' }`
     - `layout`: "Single"
     - `motion_effect`: "Auto"
     - `duration`: 5
  2. Part is appended to the current project's parts array.
  3. Frontend triggers edit transition for the new part by setting `editingPartId = part.id`.
- **UI Update:** The parts list view disappears, replaced by the focused `PartEditorForm` context for the newly added part.

---

## 3. Edit Part
- **Trigger:** User clicks any existing Part Card in the Step 1 view.
- **Actions:**
  1. Frontend sets `editingPartId = selectedPartId`.
  2. UI switches view to render `PartEditorForm` pre-populated with part details.
  3. User modifies parameters (Media source, Trimming durations, Script scripts, Motion effects).
  4. Changes are updated instantly in the frontend state store.
  5. User clicks "Save & Close" or `← Back to Story Parts`:
     - Store triggers `saveProject()` API call.
     - Frontend sets `editingPartId = null`.
- **UI Update:** Screens slide back to show the updated list of Part Cards in Step 1.

---

## 4. Configure Audio (Conditional)
- **Trigger:** User clicks "Continue to Audio" or clicks Step 2 tab.
- **Conditional Rules:**
  - If no narration scripts exist across *all* story parts, step 2 is skipped. The user is automatically routed directly to Step 3 (Subtitles).
  - If at least one part contains narration text, step 2 is activated.
- **Actions:**
  1. User selects voice preset dropdown (Storytelling, Casual, etc.).
  2. User adjusts speech speed slider.
  3. User enters background music path and volume slider levels.
  4. Adjustments update project `audio_settings` state.
  5. User clicks "Continue to Subtitles":
     - Store triggers `saveProject()` API call.
     - Active navigation step changes to Step `3`.
- **UI Update:** Screen transition to the Subtitle Style presets view.

---

## 5. Choose Subtitle Style
- **Trigger:** User clicks "Continue" in Step 2 or selects Step 3 tab.
- **Actions:**
  1. User views Mock Video Player showing dummy caption text.
  2. User selects style preset card (Documentary, Viral, News, Minimal, Podcast).
  3. Store updates `project.subtitle_style = selectedStyle`.
  4. Mock Video Player class/styling updates instantly.
  5. User clicks "Continue to Export":
     - Store triggers `saveProject()` API.
     - Active navigation step changes to Step `4`.
- **UI Update:** Screen transitions to the Export Video screen.

---

## 6. Export Video
- **Trigger:** User clicks "Export Video" primary button in Step 4.
- **Actions:**
  1. Store triggers `saveProject()` to commit final settings (Ratio, Quality, FPS) to disk.
  2. Frontend sends request to backend `/api/v1/render/{project_id}`.
  3. Backend starts rendering process in the background and returns a `job_id`.
  4. Frontend changes status to `rendering` and activates polling loop (every 1.5s).
  5. Polling fetches status from `/api/v1/render/status/{job_id}`:
     - Progress percent bar increments accordingly.
     - If status changes to `completed`:
       - Polling stops.
       - Success layout is rendered displaying download URL `http://localhost:8000/api/v1/render/output/{job_id}`.
     - If status changes to `failed`:
       - Polling stops.
       - Error panel is rendered displaying troubleshooting messages.
- **UI Update:** Setting controls disappear, replaced by render progress bars, which then transition to success/error cards upon completion.

---

## 7. Open Existing Project
- **Trigger:** User clicks "Projects" button on the header toolbar.
- **Actions:**
  1. Dialog modal opens, triggering backend API `GET /api/v1/projects` to list saved drafts.
  2. Dialog renders list of project titles with scene counts and ratios.
  3. User clicks any project item:
     - Frontend store calls `loadProject(selectedId)`.
     - Active navigation step is reset to Step `1`.
     - Editing state `editingPartId` is reset to `null`.
     - Projects dialog closes.
- **UI Update:** Workspace refreshes to Step 1 showing loaded project scenes. Toolbar input updates with active project title.

---

## 8. Delete Project
- **Trigger:** User clicks `Delete` trash icon next to a project inside the Projects Dialog list.
- **Actions:**
  1. System displays warning confirmation dialogue.
  2. If user confirms, frontend sends request to backend `/api/v1/projects/{project_id}`.
  3. Backend deletes project directory from local storage disk.
  4. Frontend refreshes the project list dialog.
  5. If the deleted project was the active project:
     - Store triggers `initNewProject()` to spawn a fresh draft template.
     - Active navigation step is reset to Step `1`.
- **UI Update:** Project list modal re-renders. Active view re-initializes to a new empty builder state.
