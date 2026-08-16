import os
from typing import List, Union
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "VoiceGuard AI"
    API_V1_STR: str = "/api"
    SECRET_KEY: str = "development_secret_key_change_in_production"
    ENVIRONMENT: str = "development"

    # Database
    DATABASE_URL: str = "sqlite:///./voiceguard.db"

    # Uploads
    UPLOAD_DIR: str = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "uploads")
    MAX_UPLOAD_SIZE_MB: int = 25
    ALLOWED_EXTENSIONS: List[str] = ["wav", "mp3", "m4a", "ogg"]
    ALLOWED_MIME_TYPES: List[str] = [
        "audio/wav",
        "audio/x-wav",
        "audio/mp3",
        "audio/mpeg",
        "audio/m4a",
        "audio/x-m4a",
        "audio/ogg",
        "audio/vorbis",
        "audio/webm", # commonly produced by MediaRecorder in browser
        "application/octet-stream"
    ]

    # ML & STT Configuration
    MODEL_PATH: str = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "ml", "model.pkl")
    WHISPER_MODEL_SIZE: str = "tiny"

    # Scoring Weights (Configurable)
    WEIGHT_SPEECH_CLARITY: float = 0.30
    WEIGHT_NOISE_SNR: float = 0.25
    WEIGHT_SPEECH_STABILITY: float = 0.20
    WEIGHT_DYNAMIC_RANGE: float = 0.15
    WEIGHT_SILENCE_RATIO: float = 0.10

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


settings = Settings()

# Ensure uploads directory exists
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
