from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db import crud
from app.schemas.audio import RecordingResponse
from app.utils.validators import validate_audio_file
from app.services.audio_service import AudioService

router = APIRouter()


@router.post("/upload", response_model=RecordingResponse, status_code=status.HTTP_201_CREATED, summary="Upload an audio file for analysis")
async def upload_audio(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Upload audio (.wav, .mp3, .m4a, .ogg, .webm).
    Validates file integrity, duration, and saves metadata to database.
    """
    file_bytes = await file.read()
    clean_filename, extension = validate_audio_file(file, file_bytes)

    # Save to disk
    filepath = AudioService.save_uploaded_file(file_bytes, clean_filename, extension)

    # Inspect audio duration & sample rate
    try:
        y, sr, duration = AudioService.process_and_inspect_audio(filepath)
    except Exception as e:
        AudioService.delete_audio_file(filepath)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Audio decoding failed: {str(e)}"
        )

    # DB record creation
    recording = crud.create_recording(
        db=db,
        filename=clean_filename,
        filepath=filepath,
        duration=round(duration, 2),
        sample_rate=sr,
        file_size=len(file_bytes),
        format=extension
    )

    return recording


@router.delete("/{audio_id}", summary="Delete an audio recording and all associated analytics")
def delete_audio(audio_id: str, db: Session = Depends(get_db)):
    recording = crud.get_recording(db, audio_id)
    if not recording:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recording not found.")

    filepath = recording.filepath
    success = crud.delete_recording(db, audio_id)
    if success and filepath:
        AudioService.delete_audio_file(filepath)

    return {"message": f"Recording {audio_id} deleted successfully."}
