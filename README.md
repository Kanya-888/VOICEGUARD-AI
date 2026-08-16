# VOICEGUARD AI
### Real-Time Speech Quality, Noise & Intelligence Platform

> **Production-Grade Portfolio Project** for Full-Stack AI Software Engineering. Demonstrates Python, FastAPI, Librosa, Scikit-Learn, PyTorch/Whisper, WebSockets, React, SQLAlchemy, Docker, and clean software architecture.

---

## 📋 Executive Overview

**VOICEGUARD AI** is a full-stack platform designed to analyze speech quality, isolate ambient background noise, classify audio segments in real time, and generate speech-to-text transcriptions.

It provides a transparent, explainable **Voice Quality Score (0–100)** computed from acoustic signal processing metrics and machine learning frame predictions.

> [!IMPORTANT]
> **Engineering Metric Disclaimer**: VoiceGuard AI quality scores, signal-to-noise ratios, and speaking rate analytics are engineering signal processing metrics. They do **NOT** constitute medical, psychological, or clinical diagnoses.

---

## 🎯 Problem Statement & Engineering Solution

- **The Problem**: Voice-over-IP (VoIP) software, voice bots, and speech dataset pipelines frequently ingest degraded audio affected by high noise floors, clipping distortion, or irregular speech pauses. Simple volume meters fail to quantify speech clarity or separate background hiss from vocal formants.
- **The Solution**: VoiceGuard AI extracts a 36-dimensional feature vector per frame (MFCCs, RMS, ZCR, Spectral Centroid, Bandwidth, Rolloff), evaluates a pre-trained ML classifier (Logistic Regression vs. Random Forest), computes Signal-to-Noise Ratios (SNR dB), runs Whisper speech-to-text, and streams live metrics over WebSockets.

---

## 🏗️ System Architecture

```mermaid
graph TD
    User([Browser User / Microphone]) --> ReactApp[React + Vite SaaS Frontend]
    ReactApp -->|REST API Requests| FastAPI[FastAPI Backend Server]
    ReactApp -->|16-bit PCM Audio Stream| WS[WebSocket Endpoint /ws/audio]

    FastAPI --> AudioService[Audio Processing Service - Librosa]
    FastAPI --> MLService[ML Classifier Engine - RandomForest/LogisticReg]
    FastAPI --> SpeechService[Speech-to-Text Engine - Whisper Provider]
    FastAPI --> ScoringEngine[Voice Quality Score Calculator]
    FastAPI --> DB[(SQLAlchemy / SQLite / PostgreSQL)]

    AudioService --> FeatureExtractor[13 MFCCs, RMS, ZCR, Spectral Features]
    MLService --> TrainedModel[model.pkl joblib Model]
```

---

## 💻 Tech Stack

- **Backend**: Python 3.11+, FastAPI, Uvicorn, Pydantic v2, SQLAlchemy, SQLite/PostgreSQL, WebSockets, `pytest`, `httpx`
- **Machine Learning & Audio Processing**: NumPy, Pandas, Librosa, SoundFile, Scikit-learn, PyTorch, OpenAI Whisper
- **Frontend**: React 18, Vite, JavaScript (ESNext), Axios, Recharts, Lucide React, CSS Custom Tokens (Glassmorphism UI)
- **DevOps & Testing**: Docker, Docker Compose, Git, Pytest

---

## 📊 Database Schema

```mermaid
erDiagram
    USERS ||--o{ RECORDINGS : owns
    RECORDINGS ||--o| ANALYSIS_RESULTS : has
    RECORDINGS ||--o{ AUDIO_SEGMENTS : contains
    RECORDINGS ||--o| TRANSCRIPTS : produces

    RECORDINGS {
        string id PK
        string filename
        float duration
        int sample_rate
        int file_size
        string format
        datetime created_at
    }

    ANALYSIS_RESULTS {
        string id PK
        string recording_id FK
        float quality_score
        float noise_score
        float speech_percentage
        float silence_percentage
        float speaking_rate
        string sentiment
        string category
        float snr_db
    }

    AUDIO_SEGMENTS {
        string id PK
        string recording_id FK
        float start_time
        float end_time
        string prediction
        float confidence
    }

    TRANSCRIPTS {
        string id PK
        string recording_id FK
        text text
        string language
        int word_count
    }
```

---

## 🚀 Quickstart & Local Setup

### Prerequisites
- Python 3.11+
- Node.js 18+ & npm
- Git

### 1. Clone & Environment Setup
```bash
git clone https://github.com/Kanya-888/VOICEGUARD-AI.git
cd VOICEGUARD-AI
cp .env.example .env
```

### 2. Backend Setup & Run
```bash
# Install backend python dependencies
pip install -r requirements.txt

# Run ML model training & synthetic dataset initialization
python backend/app/ml/train.py

# Start FastAPI Uvicorn backend server
uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```
- Interactive Swagger API Docs: `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/api/health`

### 3. Frontend Setup & Run
```bash
cd frontend
npm install
npm run dev
```
- Open browser at: `http://localhost:3000`

---

## 🧪 Running Backend Unit Tests

```bash
pytest backend/tests -v
```

Tests included:
- `test_health.py`: Healthcheck API validation
- `test_audio.py`: Audio upload validation, format checking, file size bounds, corrupted format handling
- `test_analysis.py`: End-to-end audio feature extraction, ML segment classification, transcript generation, deletion
- `test_scoring.py`: Voice Quality Score bounds (0–100), category mapping, edge cases

---

## 🐳 Running with Docker Compose

```bash
docker-compose up --build
```
This builds and launches:
1. `backend`: FastAPI app running on port `8000`
2. `frontend`: React Vite static Nginx server on port `3000`
3. `db`: PostgreSQL 15 database container on port `5432`

---

## 🔌 API & WebSocket Documentation

### Key REST Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Backend status & ML model health |
| `POST` | `/api/audio/upload` | Upload `.wav`, `.mp3`, `.m4a`, `.ogg`, `.webm` |
| `POST` | `/api/audio/{id}/analyze` | Trigger full audio analysis & STT pipeline |
| `GET` | `/api/analysis/{id}` | Get stored session analysis |
| `GET` | `/api/transcript/{id}` | Get speech-to-text transcript |
| `GET` | `/api/sessions` | List past recording sessions |
| `DELETE` | `/api/audio/{id}` | Delete recording file & DB records |

### Live WebSocket Endpoint
- **`WS /ws/audio/{session_id}`**: Send raw 16-bit PCM streaming audio chunks and receive real-time classification JSON:
  ```json
  {
    "speech_probability": 0.94,
    "noise_level": 0.18,
    "quality_score": 87,
    "prediction": "speech"
  }
  ```

---

## 📈 Future Improvements & Limitations

- **Limitations**: Real-time WebSockets perform best under low-latency network connections (<50ms). Large Whisper models (`medium`, `large`) require GPU acceleration (CUDA).
- **Future Enhancements**: Speaker diarization (multi-speaker tracking), emotion/pitch prosody tracking, WebRTC streaming protocol integration.

---

## 📄 License
Distributed under the MIT License. Created by Palvadi Kanya Kusuma Priya.
