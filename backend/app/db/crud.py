from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.audio import Recording
from app.models.analysis import AnalysisResult, AudioSegment, Transcript
from app.models.session import User


def create_recording(db: Session, filename: str, filepath: str, duration: float, sample_rate: int, file_size: int, format: str, user_id: Optional[str] = None) -> Recording:
    rec = Recording(
        filename=filename,
        filepath=filepath,
        duration=duration,
        sample_rate=sample_rate,
        file_size=file_size,
        format=format,
        user_id=user_id
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return rec


def get_recording(db: Session, recording_id: str) -> Optional[Recording]:
    return db.query(Recording).filter(Recording.id == recording_id).first()


def list_recordings(db: Session, skip: int = 0, limit: int = 100) -> List[Recording]:
    return db.query(Recording).order_by(Recording.created_at.desc()).offset(skip).limit(limit).all()


def delete_recording(db: Session, recording_id: str) -> bool:
    rec = get_recording(db, recording_id)
    if not rec:
        return False
    db.delete(rec)
    db.commit()
    return True


def save_analysis_result(
    db: Session,
    recording_id: str,
    quality_score: float,
    noise_score: float,
    speech_percentage: float,
    silence_percentage: float,
    speaking_rate: float,
    sentiment: str,
    category: str,
    snr_db: float,
    details: dict
) -> AnalysisResult:
    existing = db.query(AnalysisResult).filter(AnalysisResult.recording_id == recording_id).first()
    if existing:
        existing.quality_score = quality_score
        existing.noise_score = noise_score
        existing.speech_percentage = speech_percentage
        existing.silence_percentage = silence_percentage
        existing.speaking_rate = speaking_rate
        existing.sentiment = sentiment
        existing.category = category
        existing.snr_db = snr_db
        existing.details = details
        db.commit()
        db.refresh(existing)
        return existing

    result = AnalysisResult(
        recording_id=recording_id,
        quality_score=quality_score,
        noise_score=noise_score,
        speech_percentage=speech_percentage,
        silence_percentage=silence_percentage,
        speaking_rate=speaking_rate,
        sentiment=sentiment,
        category=category,
        snr_db=snr_db,
        details=details
    )
    db.add(result)
    db.commit()
    db.refresh(result)
    return result


def get_analysis_result(db: Session, recording_id: str) -> Optional[AnalysisResult]:
    return db.query(AnalysisResult).filter(AnalysisResult.recording_id == recording_id).first()


def save_audio_segments(db: Session, recording_id: str, segments_data: List[dict]) -> List[AudioSegment]:
    # Clear existing segments for re-analysis
    db.query(AudioSegment).filter(AudioSegment.recording_id == recording_id).delete()
    db.commit()

    created = []
    for item in segments_data:
        seg = AudioSegment(
            recording_id=recording_id,
            start_time=item["start_time"],
            end_time=item["end_time"],
            prediction=item["prediction"],
            confidence=item["confidence"]
        )
        db.add(seg)
        created.append(seg)
    db.commit()
    return created


def get_audio_segments(db: Session, recording_id: str) -> List[AudioSegment]:
    return db.query(AudioSegment).filter(AudioSegment.recording_id == recording_id).order_by(AudioSegment.start_time.asc()).all()


def save_transcript(db: Session, recording_id: str, text: str, language: str = "en", word_count: int = 0) -> Transcript:
    existing = db.query(Transcript).filter(Transcript.recording_id == recording_id).first()
    if existing:
        existing.text = text
        existing.language = language
        existing.word_count = word_count
        db.commit()
        db.refresh(existing)
        return existing

    tr = Transcript(
        recording_id=recording_id,
        text=text,
        language=language,
        word_count=word_count
    )
    db.add(tr)
    db.commit()
    db.refresh(tr)
    return tr


def get_transcript(db: Session, recording_id: str) -> Optional[Transcript]:
    return db.query(Transcript).filter(Transcript.recording_id == recording_id).first()
