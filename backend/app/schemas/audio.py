import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class RecordingBase(BaseModel):
    filename: str
    duration: float
    sample_rate: int
    format: str


class RecordingCreate(RecordingBase):
    filepath: str
    file_size: int
    user_id: Optional[str] = None


class RecordingResponse(RecordingBase):
    id: str
    user_id: Optional[str] = None
    filepath: str
    file_size: int
    created_at: datetime.datetime

    model_config = ConfigDict(from_attributes=True)
