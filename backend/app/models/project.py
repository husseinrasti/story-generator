from typing import List, Optional
from enum import Enum
from pydantic import BaseModel, Field

class Ratio(str, Enum):
    RATIO_9_16 = "9:16"
    RATIO_16_9 = "16:9"
    RATIO_1_1 = "1:1"

class SubtitleStyle(str, Enum):
    DOCUMENTARY = "Documentary"
    VIRAL = "Viral"
    NEWS = "News"
    MINIMAL = "Minimal"
    PODCAST = "Podcast"
    NONE = "None"

class VoicePreset(str, Enum):
    DOCUMENTARY = "Documentary"
    NEWS = "News"
    STORYTELLING = "Storytelling"
    DRAMATIC = "Dramatic"
    CASUAL = "Casual"

class MediaType(str, Enum):
    IMAGE = "Image"
    VIDEO = "Video"
    AUDIO = "Audio"

class LayoutType(str, Enum):
    SINGLE = "Single"
    MEDIA_A_TOP = "Media A Top"
    MEDIA_B_TOP = "Media B Top"

class MotionEffect(str, Enum):
    AUTO = "Auto"
    NONE = "None"
    ZOOM_IN = "Zoom In"
    ZOOM_OUT = "Zoom Out"
    PAN_LEFT = "Pan Left"
    PAN_RIGHT = "Pan Right"

class BgMusic(BaseModel):
    path: str
    volume: float = 0.5

class AudioSettings(BaseModel):
    voice_preset: VoicePreset
    speed: float = 1.0
    bg_music: Optional[BgMusic] = None

class Media(BaseModel):
    type: MediaType
    source: str
    trim_start: Optional[float] = None
    trim_end: Optional[float] = None
    duration: Optional[float] = None

class Part(BaseModel):
    id: str
    order: int
    media_a: Media
    media_b: Optional[Media] = None
    layout: LayoutType
    narration_text: Optional[str] = None
    motion_effect: MotionEffect
    duration: Optional[float] = None

class Project(BaseModel):
    id: str
    title: str
    ratio: Ratio
    subtitle_style: SubtitleStyle
    audio_settings: AudioSettings
    parts: List[Part]
