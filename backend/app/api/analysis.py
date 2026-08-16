from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db import crud
from app.schemas.analysis import FullAnalysisResponse, TranscriptSchema, AnalysisResultSchema, AudioSegmentSchema
from app.services.audio_service import AudioService
from app.services.feature_service import FeatureService
from app.services.noise_service import NoiseService
from app.services.speech_service import speech_service_instance
from app.services.sentiment_service import SentimentService
from app.services.scoring_service import ScoringService
from app.ml.predict import classify_audio_segments
from app.core.logging import logger

router = APIRouter()


@router.post("/audio/{audio_id}/analyze", response_model=FullAnalysisResponse, summary="Perform complete audio quality & speech intelligence analysis")
def analyze_audio(audio_id: str, db: Session = Depends(get_db)):
    recording = crud.get_recording(db, audio_id)
    if not recording:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Recording {audio_id} not found.")

    filepath = recording.filepath
    y, sr, duration = AudioService.process_and_inspect_audio(filepath)

    # 1. ML Frame Classification (speech, noise, silence)
    segments = classify_audio_segments(y, sr=sr, frame_duration=0.5)

    speech_count = sum(1 for s in segments if s["prediction"] == "speech")
    noise_count = sum(1 for s in segments if s["prediction"] == "noise")
    silence_count = sum(1 for s in segments if s["prediction"] == "silence")
    total_frames = max(1, len(segments))

    speech_pct = round((speech_count / total_frames) * 100.0, 1)
    noise_pct = round((noise_count / total_frames) * 100.0, 1)
    silence_pct = round((silence_count / total_frames) * 100.0, 1)

    # 2. Feature Extraction
    features = FeatureService.extract_full_features(y, sr=sr)

    # 3. Noise Analysis
    noise_metrics = NoiseService.analyze_noise(y, sr=sr)
    snr_db = noise_metrics["snr_db"]
    noise_score = noise_metrics["noise_score"]

    # 4. Speech-to-Text Transcription
    stt_result = speech_service_instance.transcribe(filepath)
    transcript_text = stt_result["text"]
    word_count = stt_result["word_count"]
    language = stt_result["language"]

    # 5. Speaking Rate Calculation (WPM)
    speaking_duration_sec = (speech_count * 0.5)
    speaking_duration_min = max(0.01, speaking_duration_sec / 60.0)
    wpm = round(word_count / speaking_duration_min, 1) if word_count > 0 else 0.0

    # 6. Sentiment & Acoustic Tone
    sentiment_data = SentimentService.analyze_sentiment(
        text=transcript_text,
        pitch_mean=features["spectral_centroid"]["mean"],
        rms_mean=features["rms"]["mean"]
    )
    sentiment_str = sentiment_data["sentiment"]

    # 7. Voice Quality Score
    scoring_result = ScoringService.calculate_voice_quality_score(
        speech_percentage=speech_pct,
        silence_percentage=silence_pct,
        noise_percentage=noise_pct,
        snr_db=snr_db,
        rms_std=features["rms"]["std"],
        zcr_mean=features["zcr"]["mean"]
    )

    quality_score = scoring_result["score"]
    category = scoring_result["category"]
    component_scores = scoring_result["component_scores"]

    # 8. Persist into Database
    db_analysis = crud.save_analysis_result(
        db=db,
        recording_id=audio_id,
        quality_score=quality_score,
        noise_score=noise_score,
        speech_percentage=speech_pct,
        silence_percentage=silence_pct,
        speaking_rate=wpm,
        sentiment=sentiment_str,
        category=category,
        snr_db=snr_db,
        details={
            "features": features,
            "component_scores": component_scores,
            "explanation": scoring_result["explanation"]
        }
    )

    saved_segments = crud.save_audio_segments(db=db, recording_id=audio_id, segments_data=segments)
    saved_transcript = crud.save_transcript(db=db, recording_id=audio_id, text=transcript_text, language=language, word_count=word_count)

    return FullAnalysisResponse(
        recording_id=audio_id,
        filename=recording.filename,
        duration=recording.duration,
        quality_score=quality_score,
        category=category,
        noise_score=noise_score,
        speech_percentage=speech_pct,
        silence_percentage=silence_pct,
        speaking_rate_wpm=wpm,
        sentiment=sentiment_str,
        snr_db=snr_db,
        transcript=TranscriptSchema.model_validate(saved_transcript),
        segments=[AudioSegmentSchema.model_validate(seg) for seg in saved_segments],
        component_scores=component_scores
    )


@router.get("/analysis/{audio_id}", response_model=FullAnalysisResponse, summary="Get stored analysis result for a recording")
def get_analysis(audio_id: str, db: Session = Depends(get_db)):
    recording = crud.get_recording(db, audio_id)
    if not recording:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recording not found.")

    analysis = crud.get_analysis_result(db, audio_id)
    if not analysis:
        # Trigger analysis automatically if requested but not yet performed
        return analyze_audio(audio_id, db)

    segments = crud.get_audio_segments(db, audio_id)
    transcript = crud.get_transcript(db, audio_id)
    details = analysis.details or {}

    return FullAnalysisResponse(
        recording_id=audio_id,
        filename=recording.filename,
        duration=recording.duration,
        quality_score=analysis.quality_score,
        category=analysis.category or "Good",
        noise_score=analysis.noise_score,
        speech_percentage=analysis.speech_percentage,
        silence_percentage=analysis.silence_percentage,
        speaking_rate_wpm=analysis.speaking_rate,
        sentiment=analysis.sentiment or "Neutral",
        snr_db=analysis.snr_db or 0.0,
        transcript=TranscriptSchema.model_validate(transcript) if transcript else None,
        segments=[AudioSegmentSchema.model_validate(s) for s in segments],
        component_scores=details.get("component_scores", {})
    )


@router.get("/transcript/{audio_id}", response_model=TranscriptSchema, summary="Get transcript for an audio recording")
def get_transcript(audio_id: str, db: Session = Depends(get_db)):
    transcript = crud.get_transcript(db, audio_id)
    if not transcript:
        # Check if recording exists
        recording = crud.get_recording(db, audio_id)
        if not recording:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recording not found.")
        # Trigger analysis
        analyze_audio(audio_id, db)
        transcript = crud.get_transcript(db, audio_id)

    return TranscriptSchema.model_validate(transcript)
