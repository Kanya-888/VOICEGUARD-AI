# VoiceGuard AI — API & WebSocket Reference

## REST API Endpoints

### Health Check
- **`GET /api/health`**
  - **Summary**: Returns server health status, project name, environment, and loaded ML model.
  - **Response**: `200 OK`
    ```json
    {
      "status": "healthy",
      "project": "VoiceGuard AI",
      "environment": "development",
      "ml_model": "RandomForest",
      "version": "1.0.0"
    }
    ```

---

### Audio Upload & Management
- **`POST /api/audio/upload`**
  - **Summary**: Upload an audio file (.wav, .mp3, .m4a, .ogg, .webm).
  - **Payload**: `multipart/form-data` with `file` parameter.
  - **Response**: `201 Created`
    ```json
    {
      "id": "e6a4b18c-3914-4112-984c-3f9c6d4e1234",
      "filename": "speech_test.wav",
      "duration": 4.5,
      "sample_rate": 22050,
      "file_size": 198420,
      "format": "wav",
      "created_at": "2026-08-16T12:00:00Z"
    }
    ```

- **`DELETE /api/audio/{audio_id}`**
  - **Summary**: Delete recording file and all associated database analysis records.
  - **Response**: `200 OK`

---

### Analysis & Speech Intelligence
- **`POST /api/audio/{audio_id}/analyze`**
  - **Summary**: Execute feature extraction, ML frame classification, STT transcription, and quality scoring.
  - **Response**: `200 OK` (FullAnalysisResponse)

- **`GET /api/analysis/{audio_id}`**
  - **Summary**: Retrieve stored analysis result.

- **`GET /api/transcript/{audio_id}`**
  - **Summary**: Retrieve speech-to-text transcript.

---

### Sessions History
- **`GET /api/sessions?skip=0&limit=50`**
  - **Summary**: Retrieve list of previous audio analysis sessions.

- **`GET /api/sessions/{session_id}`**
  - **Summary**: Retrieve detailed session analysis and segment breakdown.

---

## WebSocket Streaming Endpoint

- **`WS /ws/audio/{session_id}`**
  - **Summary**: Live real-time audio chunk classification over WebSockets.
  - **Client Request**: Binary 16-bit PCM raw audio bytes or JSON PCM arrays.
  - **Server Broadcast**: JSON frame payload:
    ```json
    {
      "session_id": "live_demo_123",
      "speech_probability": 0.94,
      "noise_level": 0.18,
      "quality_score": 87,
      "prediction": "speech",
      "snr_db": 24.5
    }
    ```
