# VoiceGuard AI — System Architecture & Design Specification

## Overview

VoiceGuard AI is a high-performance, modular full-stack platform designed to process, classify, and analyze voice audio quality in real time. It combines FastAPI back-end services, Librosa audio feature extraction, Scikit-learn machine learning classification, OpenAI Whisper speech-to-text, and a React modern SaaS dashboard.

---

## Architectural Dataflow Diagram

```mermaid
sequenceDiagram
    autonumber
    participant User as React Frontend / Mic
    participant API as FastAPI Backend
    participant AudioProc as Librosa / Feature Engine
    participant ML as ML Classifier (RandomForest/LogisticReg)
    participant STT as Whisper Speech-to-Text
    participant DB as SQLAlchemy (SQLite / PostgreSQL)

    User->>API: POST /api/audio/upload (Audio File / Mic WebM)
    API->>AudioProc: Load PCM Audio & Validate Format
    AudioProc-->>API: Signal Array (y), Sample Rate (sr), Duration
    API->>ML: Extract 36 Feature Vector per 0.5s Frame
    ML-->>API: Predictions (Speech, Noise, Silence) + Confidence
    API->>STT: Transcribe Audio File
    STT-->>API: Text Transcript & Word Count
    API->>API: Calculate SNR dB, WPM & 0-100 Voice Quality Score
    API->>DB: Save Session, AnalysisResult, AudioSegments & Transcript
    API-->>User: JSON Payload (FullAnalysisResponse)
```

---

## Technical Component Architecture

### 1. Backend Service Layer (`backend/app/services/`)
- **AudioService**: Validates file magic bytes, MIME type, size limits (25MB), cleans file paths, converts PCM formats.
- **FeatureService**: Extracts 13 MFCCs, RMS energy, Zero Crossing Rate (ZCR), Spectral Centroid, Bandwidth, and Rolloff.
- **NoiseService**: Computes Signal-to-Noise Ratio (SNR dB) by isolating bottom 10th percentile energy frames.
- **SpeechService**: Pluggable speech-to-text provider pattern supporting local Whisper models or fallback engine.
- **ScoringService**: Calculates a transparent 0-100 Voice Quality Score based on weighted clarity, noise, dynamic range, stability, and silence balance.

### 2. Machine Learning Pipeline (`backend/app/ml/`)
- Frame-by-frame 36-dimensional feature vector extraction.
- Comparative model training (`train.py`) between **Logistic Regression** and **Random Forest**.
- Automatic selection of the highest macro F1-score model saved as `model.pkl`.

### 3. Database Layer (`backend/app/db/` & `models/`)
- **Users**: User credentials and sessions.
- **Recordings**: Metadata on raw audio files.
- **AnalysisResults**: Aggregated quality score, SNR, speaking rate, category.
- **AudioSegments**: Time-stamped frame predictions (`speech`, `noise`, `silence`).
- **Transcripts**: Full text transcript and word metrics.

### 4. Real-Time WebSockets (`/ws/audio/{session_id}`)
- Asynchronous streaming endpoint receiving raw 16-bit PCM chunks from the browser MediaRecorder.
- Instantaneous feature extraction and classification returning live probability & noise floor metrics.
