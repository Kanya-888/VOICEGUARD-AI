from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db import crud
from app.schemas.session import SessionItemResponse, SessionDetailResponse
from app.schemas.audio import RecordingResponse
from app.schemas.analysis import AnalysisResultSchema, TranscriptSchema, AudioSegmentSchema

router = APIRouter()


@router.get("/sessions", response_model=List[SessionItemResponse], summary="List all audio analysis sessions")
def list_sessions(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db)
):
    recordings = crud.list_recordings(db, skip=skip, limit=limit)
    items = []

    for rec in recordings:
        analysis = crud.get_analysis_result(db, rec.id)
        items.append(SessionItemResponse(
            id=rec.id,
            recording_id=rec.id,
            filename=rec.filename,
            duration=rec.duration,
            created_at=rec.created_at,
            quality_score=analysis.quality_score if analysis else None,
            category=analysis.category if analysis else None,
            speech_percentage=analysis.speech_percentage if analysis else None,
            noise_score=analysis.noise_score if analysis else None,
            speaking_rate=analysis.speaking_rate if analysis else None
        ))

    return items


@router.get("/sessions/{session_id}", response_model=SessionDetailResponse, summary="Get session details")
def get_session_details(session_id: str, db: Session = Depends(get_db)):
    recording = crud.get_recording(db, session_id)
    if not recording:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Session {session_id} not found.")

    analysis = crud.get_analysis_result(db, session_id)
    transcript = crud.get_transcript(db, session_id)
    segments = crud.get_audio_segments(db, session_id)

    return SessionDetailResponse(
        session_id=session_id,
        recording=RecordingResponse.model_validate(recording),
        analysis=AnalysisResultSchema.model_validate(analysis) if analysis else None,
        transcript=TranscriptSchema.model_validate(transcript) if transcript else None,
        segments=[AudioSegmentSchema.model_validate(s) for s in segments]
    )
