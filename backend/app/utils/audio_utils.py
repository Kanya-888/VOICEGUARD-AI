import io
import os
import wave
import numpy as np
import soundfile as sf
import librosa
from fastapi import HTTPException, status


def load_audio_signal(filepath_or_bytes, target_sr: int = 22050):
    """
    Safely load audio into float32 numpy array and sample rate.
    Handles WAV, MP3, OGG, WebM, M4A via librosa or soundfile.
    """
    try:
        if isinstance(filepath_or_bytes, (str, os.PathLike)):
            y, sr = librosa.load(filepath_or_bytes, sr=target_sr, mono=True)
        else:
            bio = io.BytesIO(filepath_or_bytes)
            y, sr = librosa.load(bio, sr=target_sr, mono=True)

        if len(y) == 0:
            raise ValueError("Audio array is empty after loading.")
        
        duration = float(len(y) / sr)
        return y, sr, duration
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Corrupted or invalid audio file format: {str(e)}"
        )


def convert_pcm_chunk_to_float32(raw_pcm_bytes: bytes, sample_rate: int = 16000) -> np.ndarray:
    """
    Convert raw 16-bit PCM bytes (from browser WebSocket) to float32 numpy array [-1.0, 1.0].
    """
    if len(raw_pcm_bytes) % 2 != 0:
        raw_pcm_bytes = raw_pcm_bytes[:-(len(raw_pcm_bytes) % 2)]

    int16_arr = np.frombuffer(raw_pcm_bytes, dtype=np.int16)
    float32_arr = int16_arr.astype(np.float32) / 32768.0
    return float32_arr


def generate_synthetic_audio(duration: float = 3.0, sample_rate: int = 22050, mode: str = "mixed") -> np.ndarray:
    """
    Generate synthetic test audio array (sine wave speech simulation + white noise + silence).
    Useful for unit testing and offline training set generation.
    """
    t = np.linspace(0, duration, int(sample_rate * duration), False)
    if mode == "speech":
        # Formant-like harmonic sine wave with envelope
        signal = 0.5 * np.sin(2 * np.pi * 220 * t) + 0.3 * np.sin(2 * np.pi * 440 * t)
        envelope = np.abs(np.sin(2 * np.pi * 1.5 * t))
        return (signal * envelope).astype(np.float32)
    elif mode == "noise":
        # Gaussian white noise
        return (0.15 * np.random.normal(0, 1, int(sample_rate * duration))).astype(np.float32)
    elif mode == "silence":
        # Near silence with tiny background floor
        return (0.001 * np.random.normal(0, 1, int(sample_rate * duration))).astype(np.float32)
    else:
        # Mixed: 1s speech, 1s noise, 1s silence
        third = int(sample_rate * 1.0)
        s_part = generate_synthetic_audio(1.0, sample_rate, "speech")
        n_part = generate_synthetic_audio(1.0, sample_rate, "noise")
        z_part = generate_synthetic_audio(1.0, sample_rate, "silence")
        return np.concatenate([s_part, n_part, z_part]).astype(np.float32)
