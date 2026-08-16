import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict
from app.schemas.audio import RecordingResponse
from app.schemas.analysis import AnalysisResultSchema, TranscriptSchema, AudioSegmentSchema


class UserSchema(BaseModel):
    id: str
    name: str
    email: Optional[str] = None
    created_at: datetime.datetime

    model_config = ConfigDict(from_attributes=True)


class SessionItemResponse(BaseModel):
    id: str
    recording_id: str
    filename: str
    duration: float
    created_at: datetime.datetime
    quality_score: Optional[float] = None
    category: Optional[str] = None
    speech_percentage: Optional[float] = None
    noise_score: Optional[float] = None
    speaking_rate: Optional[float] = None

    model_config = ConfigDict(from_attributes=True)


class SessionDetailResponse(BaseModel):
    session_id: str
    recording: RecordingResponse
    analysis: Optional[AnalysisResultSchema] = None
    transcript: Optional[TranscriptSchema] = None
    segments: List[AudioSegmentSchema] = []

    model_config = ConfigDict(from_attributes=True)
