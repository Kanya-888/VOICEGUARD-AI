import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.logging import logger
from app.db.database import init_db
from app.ml.predict import load_model
from app.api import health, audio, analysis, sessions, websocket


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup sequence
    logger.info("Initializing VoiceGuard AI backend...")
    init_db()
    load_model()
    logger.info("VoiceGuard AI startup sequence completed successfully.")
    yield
    # Shutdown sequence
    logger.info("Shutting down VoiceGuard AI backend.")


app = FastAPI(
    title=settings.PROJECT_NAME,
    description=(
        "VoiceGuard AI — Real-Time Speech Quality, Noise & Intelligence Platform. "
        "Provides signal processing feature extraction, ML speech/noise/silence classification, "
        "transparent voice quality scoring, Whisper speech-to-text transcription, and WebSocket audio streaming."
    ),
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow local React frontend & external dev clients
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static uploaded audio files
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include API Routers
app.include_router(health.router, prefix=settings.API_V1_STR, tags=["Health"])
app.include_router(audio.router, prefix=settings.API_V1_STR + "/audio", tags=["Audio Upload & Management"])
app.include_router(analysis.router, prefix=settings.API_V1_STR, tags=["Analysis & STT"])
app.include_router(sessions.router, prefix=settings.API_V1_STR, tags=["Sessions & History"])
app.include_router(websocket.router, tags=["WebSocket Streaming"])


@app.get("/", include_in_schema=False)
def root():
    return {
        "message": "Welcome to VoiceGuard AI API",
        "docs": "/docs",
        "health": f"{settings.API_V1_STR}/health"
    }
