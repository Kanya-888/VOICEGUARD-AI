import json
import asyncio
import numpy as np
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, status
from app.utils.audio_utils import convert_pcm_chunk_to_float32
from app.ml.predict import predict_frame
from app.services.noise_service import NoiseService
from app.core.logging import logger

router = APIRouter()


@router.websocket("/ws/audio/{session_id}")
async def websocket_audio_stream(websocket: WebSocket, session_id: str):
    """
    Real-time WebSockets streaming endpoint.
    Accepts raw PCM 16-bit binary audio chunks or JSON frame messages.
    Extracts features, runs ML classifier, and returns immediate JSON metrics.
    """
    await websocket.accept()
    logger.info(f"WebSocket client connected for session: {session_id}")

    audio_buffer = np.array([], dtype=np.float32)
    sample_rate = 16000 # Default streaming sample rate from MediaRecorder WebAudio API

    try:
        while True:
            # Receive either binary PCM or text frames
            message = await websocket.receive()

            chunk_float32 = None
            if "bytes" in message and message["bytes"]:
                chunk_bytes = message["bytes"]
                chunk_float32 = convert_pcm_chunk_to_float32(chunk_bytes, sample_rate=sample_rate)
            elif "text" in message and message["text"]:
                try:
                    payload = json.loads(message["text"])
                    if "pcm_data" in payload and isinstance(payload["pcm_data"], list):
                        chunk_float32 = np.array(payload["pcm_data"], dtype=np.float32)
                except Exception:
                    pass

            if chunk_float32 is not None and len(chunk_float32) > 0:
                audio_buffer = np.concatenate([audio_buffer, chunk_float32])

                # Process when buffer has at least 0.25 seconds (~4000 samples)
                min_samples = int(sample_rate * 0.25)
                if len(audio_buffer) >= min_samples:
                    # Extract slice for instant frame analysis
                    analysis_chunk = audio_buffer[-int(sample_rate * 1.0):] # Last 1 second window

                    # Run ML prediction off-thread or directly if fast
                    loop = asyncio.get_event_loop()
                    label, confidence = await loop.run_in_executor(
                        None, predict_frame, analysis_chunk, sample_rate
                    )

                    # Compute live noise level & quality score approximation
                    noise_metrics = NoiseService.analyze_noise(analysis_chunk, sr=sample_rate)
                    noise_level = round(float(1.0 - (noise_metrics["noise_score"] / 100.0)), 2)

                    speech_prob = round(confidence if label == "speech" else (1.0 - confidence) * 0.3, 2)
                    live_quality = int(round(confidence * 85 + (1.0 - noise_level) * 15))
                    live_quality = max(0, min(100, live_quality))

                    response_payload = {
                        "session_id": session_id,
                        "speech_probability": speech_prob,
                        "noise_level": noise_level,
                        "quality_score": live_quality,
                        "prediction": label,
                        "snr_db": noise_metrics["snr_db"]
                    }

                    await websocket.send_text(json.dumps(response_payload))

                    # Keep buffer from growing indefinitely (max 5 seconds)
                    max_buffer_size = sample_rate * 5
                    if len(audio_buffer) > max_buffer_size:
                        audio_buffer = audio_buffer[-max_buffer_size:]

            await asyncio.sleep(0.01)

    except WebSocketDisconnect:
        logger.info(f"WebSocket client disconnected for session: {session_id}")
    except Exception as e:
        logger.error(f"WebSocket error for session {session_id}: {e}")
        try:
            await websocket.close(code=status.WS_1011_INTERNAL_ERROR)
        except Exception:
            pass
