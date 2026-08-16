import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, ConfigDict


class AudioSegmentSchema(BaseModel):
    id: Optional[str] = None
    start_time: float
    end_time: float
    prediction: str
    confidence: float

    model_config = ConfigDict(from_attributes=True)


class TranscriptSchema(BaseModel):
    id: Optional[str] = None
    text: str
    language: str = "en"
    word_count: int = 0
    created_at: Optional[datetime.datetime] = None

    model_config = ConfigDict(from_attributes=True)


class AnalysisResultSchema(BaseModel):
    id: Optional[str] = None
    recording_id: str
    quality_score: float
    noise_score: float
    speech_percentage: float
    silence_percentage: float
    speaking_rate: float
    sentiment: Optional[str] = "Neutral"
    category: str = "Good"
    snr_db: Optional[float] = 0.0
    details: Optional[Dict[str, Any]] = None
    created_at: Optional[datetime.datetime] = None

    model_config = ConfigDict(from_attributes=True)


class FullAnalysisResponse(BaseModel):
    recording_id: str
    filename: str
    duration: float
    quality_score: float
    category: str
    noise_score: float
    speech_percentage: float
    silence_percentage: float
    speaking_rate_wpm: float
    sentiment: str
    snr_db: float
    transcript: Optional[TranscriptSchema] = None
    segments: List[AudioSegmentSchema] = []
    component_scores: Dict[str, float] = {}
    disclaimer: str = (
        "VoiceGuard AI analytics are engineering signal processing metrics and machine "
        "learning predictions. They do NOT constitute medical or psychological diagnoses."
    )

    model_config = ConfigDict(from_attributes=True)
