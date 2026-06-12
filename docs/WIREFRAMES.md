# UI Wireframes — Short Video Generator

This document provides text-based structural wireframes and structural layout outlines for all seven pages of the Next.js Web-First interface.

---

## Global App Layout

Every screen share the same global outer shell:

```text
+-------------------------------------------------------------------------+
| [Folder] Projects             Editable Project Name        + New Project| (Toolbar)
+-------------------------------------------------------------------------+
|                  1. Story Builder  >  2. Audio  >  3. Subtitles  >  4. Export (Step Indicator)
+-------------------------------------------------------------------------+
|                                                                         |
|                              PAGE CONTENT AREA                          |
|                                                                         |
+-------------------------------------------------------------------------+
```

---

## 1. Story Builder Page

```text
                               Story Builder
             Structure your story by adding and arranging scenes.

  +-----------------------------------------------------------------------+
  |  [^]  PART 1                                                          |
  |  [v]  Media: image_01.png                                  [Edit] [X] | (Part Card)
  |       Narration: "Long ago, in a galaxy far away..."                  |
  +-----------------------------------------------------------------------+
  |  [^]  PART 2                                                          |
  |  [v]  Media: space_clip.mp4 (Trim: 0.0s - 8.5s)            [Edit] [X] | (Part Card)
  |       Narration: "A star was born out of dust."                       |
  +-----------------------------------------------------------------------+

             +-------------------------------------------------+
             |              + Add Scene Part                   | (Inviting Dashed Button)
             +-------------------------------------------------+

             +-------------------------------------------------+
             |             Continue to Audio  ->               | (Primary Button)
             +-------------------------------------------------+
```

---

## 2. Part Editor (Nested Context)

Replaces Step 1 view when `Edit` is clicked on any Part Card.

```text
                          <- Back to Story Parts

                               Part Editor
             Configure media, layout, and narration for this scene.

  1. MEDIA
  +-----------------------------------------------------------------------+
  | Type: [ Image / Video ]                                               |
  | Source: [ https://example.com/media.mp4             ] [ Download ]    |
  | Layout: [ Single Media / Split: Media A Top / Split: Media B Top ]    |
  |                                                                       |
  | -- If Secondary Media is selected --                                  |
  | Type B: [ Image / Video ]                                             |
  | Source B: [ path/to/local/image.png                  ]                |
  +-----------------------------------------------------------------------+

  2. TRIMMING (Visible if Video)
  +-----------------------------------------------------------------------+
  | Trim Start: [ 0.0s ]                       Trim End: [ 10.5s ]        |
  +-----------------------------------------------------------------------+

  3. NARRATION & TIMING
  +-----------------------------------------------------------------------+
  | Script Text:                                                          |
  | [ Write the narration speech here...                                ] |
  |                                                                       |
  | -- Image Only Fallback --                                             |
  | Static Duration: [ 5 ] seconds                                        |
  +-----------------------------------------------------------------------+

  4. MOTION
  +-----------------------------------------------------------------------+
  | Motion Effect: [ Auto Match / Zoom In / Zoom Out / Pan Left / ... ]   |
  +-----------------------------------------------------------------------+

  5. PREVIEW
  +-----------------------------------------------------------------------+
  |  +-----------------------------------------------------------------+  |
  |  |                                                                 |  |
  |  |                     [ MEDIA PREVIEW PLAYER ]                    |  |
  |  |                                                                 |  |
  |  +-----------------------------------------------------------------+  |
  +-----------------------------------------------------------------------+

             +-------------------------------------------------+
             |                  Save & Close                   | (Primary Button)
             +-------------------------------------------------+
```

---

## 3. Audio Page

```text
                              Audio Settings
             Configure narration voice presets and background audio.

  NARRATION
  +-----------------------------------------------------------------------+
  | Preset Voice: [ Storytelling / Documentary / News / Casual ... ]      |
  |                                                                       |
  | Speaking Speed:                                                       |
  | [========================O--------------------------------------]     |
  | (0.5x)                  1.0x                                   (2.0x) |
  +-----------------------------------------------------------------------+

  BACKGROUND MUSIC
  +-----------------------------------------------------------------------+
  | Audio File Path: [ path/to/soundtrack.mp3                           ] |
  |                                                                       |
  | Music Volume:                                                         |
  | [====================================O--------------------------]     |
  | (0%)                                60%                        (100%) |
  +-----------------------------------------------------------------------+

  AUDIO MIX PREVIEW
  +-----------------------------------------------------------------------+
  |  (Play)  Voice Synthesis Preview                                      |
  |          Generate and mix a 5-second sample locally.                  |
  +-----------------------------------------------------------------------+

             +--------------------+     +--------------------+
             |      <- Back       |     |     Continue ->    |
             +--------------------+     +--------------------+
```

---

## 4. Subtitles Page

```text
                              Subtitle Style
             Choose how subtitles are rendered over your video.

  VISUAL PREVIEW (Subtitles text overlay adapts to style selected below)
  +-----------------------------------------------------------------------+
  |  +-----------------------------------------------------------------+  |
  |  |                                                                 |  |
  |  |                        [ PREVIEW PLAYER ]                       |  |
  |  |                                                                 |  |
  |  |                     "Caption text overlay"                      |  |
  |  |                                                                 |  |
  |  +-----------------------------------------------------------------+  |
  +-----------------------------------------------------------------------+

  STYLE PRESETS
  +-----------------------------------------------------------------------+
  | (o) Documentary                                                       |
  |     Classic sans-serif with a dark backing box.                       |
  +-----------------------------------------------------------------------+
  | ( ) Viral                                                             |
  |     TikTok font, uppercase yellow block with shake animation.         |
  +-----------------------------------------------------------------------+
  | ( ) News                                                              |
  |     High-contrast thick banner style ticker.                           |
  +-----------------------------------------------------------------------+
  | ( ) Minimal / Podcast                                                 |
  |     Elegant captioning at bottom, large tracking.                     |
  +-----------------------------------------------------------------------+

             +--------------------+     +--------------------+
             |      <- Back       |     |     Continue ->    |
             +--------------------+     +--------------------+
```

---

## 5. Export Page

```text
                               Export Video
             Render and download your final MP4 video file.

  FINAL MOCKUP PREVIEW
  +-----------------------------------------------------------------------+
  |  +---------------------------+                                        |
  |  |                           |                                        |
  |  |    [ MOCK PLAYER ]        | (Adapts to 9:16 / 16:9 / 1:1)          |
  |  |                           |                                        |
  |  +---------------------------+                                        |
  +-----------------------------------------------------------------------+

  EXPORT CONFIGURATION
  +-----------------------------------------------------------------------+
  | Aspect Ratio: [ 9:16 Vertical / 16:9 Landscape / 1:1 Square ]         |
  | Quality:      [ Fast / Balanced / Best ]                              |
  | Framerate:    [ 30 FPS / 60 FPS ]                                     |
  |                                                                       |
  | Output Format: MP4 (Video: H.264, Audio: AAC)                         |
  | Duration Summary: 2 Scenes (~15s)                                     |
  +-----------------------------------------------------------------------+

             +-------------------------------------------------+
             |                 Export Video                    | (Primary Action)
             +-------------------------------------------------+

  -- RENDER PROGRESS -- (Replaces export settings during generation)
  +-----------------------------------------------------------------------+
  | [Loader] Compiling scenes...                                          |
  | Progress: [====================O------------------------] 45%         |
  +-----------------------------------------------------------------------+

  -- EXPORT SUCCESS --
  +-----------------------------------------------------------------------+
  | (Check) Render Complete!                                              |
  |                                                                       |
  | [=========== DOWNLOAD MP4 VIDEO (Green Button) ============]           |
  +-----------------------------------------------------------------------+
```

---

## 6. Project List Dialog

Triggered by clicking the "Projects" toolbar item.

```text
  +-----------------------------------------------------------------------+
  | Select Project                                                    [X] |
  |                                                                       |
  | +-------------------------------------------------------------------+ |
  | | History Documentary (2 Parts, 9:16)                     [Delete]  | |
  | +-------------------------------------------------------------------+ |
  | | Pinterest Compilation (12 Parts, 1:1)                   [Delete]  | |
  | +-------------------------------------------------------------------+ |
  |                                                                       |
  |                                                     [Close]           |
  +-----------------------------------------------------------------------+
```

---

## 7. Global Settings Panel

Accessible via settings/configuration links.

```text
  +-----------------------------------------------------------------------+
  | Settings                                                          [X] |
  |                                                                       |
  | Defaults:                                                             |
  | Default Voice preset:   [ Documentary / Casual ... ]                  |
  | Default Subtitle style: [ Documentary / None ... ]                    |
  | Target Export Path:     [ /Users/hussein/Movies/                     ] |
  |                                                                       |
  |                                                     [Save]            |
  +-----------------------------------------------------------------------+
```
