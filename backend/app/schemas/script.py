from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum
from datetime import datetime

class Platform(str, Enum):
    TIKTOK = "tiktok"
    YOUTUBE = "youtube"
    INSTAGRAM = "instagram"
    LINKEDIN = "linkedin"

class ScriptStructure(str, Enum):
    PROBLEM_AGITATE_SOLVE = "problem_agitate_solve"
    LISTICLE = "listicle"
    STORY_ARC = "story_arc"
    HOOK_VALUE_CTA = "hook_value_cta"
    TUTORIAL = "tutorial"

class HookRequest(BaseModel):
    topic: str = Field(..., description="Main topic or subject of the video")
    platform: Platform = Field(..., description="Target platform")
    target_audience: Optional[str] = Field(None, description="Target audience description")
    tone: Optional[str] = Field("engaging", description="Desired tone (e.g., engaging, professional, casual)")
    num_variations: Optional[int] = Field(3, description="Number of hook variations to generate")

class HookResponse(BaseModel):
    hooks: List[str] = Field(..., description="List of generated hooks")
    platform: Platform
    hook_duration: str = Field(..., description="Recommended hook duration")
    tips: List[str] = Field(..., description="Platform-specific tips for hooks")

class ScriptRequest(BaseModel):
    topic: str = Field(..., description="Main topic or subject of the video")
    platform: Platform = Field(..., description="Target platform")
    structure: ScriptStructure = Field(..., description="Script structure template")
    target_duration: Optional[int] = Field(60, description="Target video duration in seconds")
    target_audience: Optional[str] = Field(None, description="Target audience description")
    key_points: Optional[List[str]] = Field(None, description="Key points to cover")
    tone: Optional[str] = Field("engaging", description="Desired tone")
    include_hook: Optional[bool] = Field(True, description="Whether to include an optimized hook")
    include_cta: Optional[bool] = Field(True, description="Whether to include a call-to-action")

class PacingRecommendation(BaseModel):
    section: str
    duration_seconds: int
    words_per_minute: int
    tips: List[str]

class ScriptSection(BaseModel):
    name: str
    content: str
    duration_seconds: int
    word_count: int
    pacing_notes: Optional[str] = None

class ScriptResponse(BaseModel):
    title: str
    hook: Optional[str] = None
    sections: List[ScriptSection]
    cta: Optional[str] = None
    full_script: str
    total_word_count: int
    estimated_duration_seconds: int
    pacing_recommendations: List[PacingRecommendation]
    platform_tips: List[str]

class CTARequest(BaseModel):
    script_content: str = Field(..., description="The main script content")
    platform: Platform
    goal: str = Field(..., description="Goal of the CTA (e.g., subscribe, buy, follow)")
    style: Optional[str] = Field("direct", description="CTA style (direct, soft, urgent)")

class CTAResponse(BaseModel):
    cta_variations: List[str]
    placement_recommendation: str
    tips: List[str]

class TeleprompterSettings(BaseModel):
    font_size: Optional[int] = Field(32, description="Font size in pixels")
    scroll_speed: Optional[int] = Field(2, description="Scroll speed (1-5)")
    mirror_mode: Optional[bool] = Field(False, description="Mirror text for teleprompter")
    highlight_cues: Optional[bool] = Field(True, description="Highlight timing cues")

class TeleprompterExport(BaseModel):
    script_id: Optional[str] = None
    script_content: str
    settings: Optional[TeleprompterSettings] = None

class TeleprompterResponse(BaseModel):
    formatted_script: str
    timing_markers: List[dict]
    total_duration: int
    settings_applied: TeleprompterSettings

class AnalyticsData(BaseModel):
    script_id: str
    views: int = 0
    watch_time_seconds: float = 0
    retention_rate: float = 0
    engagement_rate: float = 0
    click_through_rate: float = 0
    platform: Platform
    recorded_at: datetime = Field(default_factory=datetime.utcnow)

class PerformanceFeedback(BaseModel):
    script_id: str
    analytics: AnalyticsData
    improvements: List[str]
    hook_performance: str
    cta_performance: str
    recommended_changes: List[str]
