export type Ratio = "9:16" | "16:9" | "1:1";

export type SubtitleStyle = "Documentary" | "Viral" | "News" | "Minimal" | "Podcast" | "None";

export type VoicePreset = "Documentary" | "News" | "Storytelling" | "Dramatic" | "Casual";

export type MediaType = "Image" | "Video" | "Audio";

export type LayoutType = "Single" | "Media A Top" | "Media B Top";

export type MotionEffect = "Auto" | "None" | "Zoom In" | "Zoom Out" | "Pan Left" | "Pan Right";

export interface BgMusic {
  path: string;
  volume: number;
}

export interface AudioSettings {
  voice_preset: VoicePreset;
  speed: number;
  bg_music?: BgMusic;
}

export interface Media {
  type: MediaType;
  source: string; // File path or URL
  trim_start?: number; // In seconds
  trim_end?: number; // In seconds
  duration?: number; // In seconds
}

export interface Part {
  id: string;
  order: number;
  media_a: Media;
  media_b?: Media;
  layout: LayoutType;
  narration_text?: string;
  motion_effect: MotionEffect;
  duration?: number; // Manual duration for image-only parts without narration
}

export interface Project {
  id: string;
  title: string;
  ratio: Ratio;
  subtitle_style: SubtitleStyle;
  audio_settings: AudioSettings;
  parts: Part[];
}
