import datetime
import uuid
from sqlalchemy import Column, String, Float, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.db.database import Base


class Recording(Base):
    __tablename__ = "recordings"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    filename = Column(String(255), nullable=False)
    filepath = Column(String(500), nullable=False)
    file_size = Column(Integer, nullable=False, default=0)
    duration = Column(Float, nullable=False, default=0.0)
    sample_rate = Column(Integer, nullable=False, default=22050)
    format = Column(String(20), nullable=False, default="wav")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="recordings")
    analysis_result = relationship("AnalysisResult", back_populates="recording", uselist=False, cascade="all, delete-orphan")
    segments = relationship("AudioSegment", back_populates="recording", cascade="all, delete-orphan")
    transcript = relationship("Transcript", back_populates="recording", uselist=False, cascade="all, delete-orphan")
