import datetime
import uuid
from sqlalchemy import Column, String, Float, Integer, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.db.database import Base


class AnalysisResult(Base):
    __tablename__ = "analysis_results"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    recording_id = Column(String(36), ForeignKey("recordings.id", ondelete="CASCADE"), nullable=False, unique=True)
    quality_score = Column(Float, nullable=False)
    noise_score = Column(Float, nullable=False)
    speech_percentage = Column(Float, nullable=False)
    silence_percentage = Column(Float, nullable=False)
    speaking_rate = Column(Float, nullable=False)
    sentiment = Column(String(50), nullable=True, default="Neutral")
    category = Column(String(50), nullable=False, default="Good")
    snr_db = Column(Float, nullable=True, default=0.0)
    details = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    recording = relationship("Recording", back_populates="analysis_result")


class AudioSegment(Base):
    __tablename__ = "audio_segments"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    recording_id = Column(String(36), ForeignKey("recordings.id", ondelete="CASCADE"), nullable=False)
    start_time = Column(Float, nullable=False)
    end_time = Column(Float, nullable=False)
    prediction = Column(String(50), nullable=False) # speech, noise, silence
    confidence = Column(Float, nullable=False)

    recording = relationship("Recording", back_populates="segments")


class Transcript(Base):
    __tablename__ = "transcripts"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    recording_id = Column(String(36), ForeignKey("recordings.id", ondelete="CASCADE"), nullable=False, unique=True)
    text = Column(Text, nullable=False)
    language = Column(String(10), nullable=False, default="en")
    word_count = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    recording = relationship("Recording", back_populates="transcript")
