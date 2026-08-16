import os
import uuid
import soundfile as sf
import librosa
from app.core.config import settings
from app.utils.audio_utils import load_audio_signal
from app.core.logging import logger


class AudioService:
    @staticmethod
    def save_uploaded_file(file_bytes: bytes, filename: str, extension: str) -> str:
        """Save raw uploaded audio file to uploads directory with unique ID prefix."""
        unique_id = str(uuid.uuid4())[:8]
        safe_name = f"{unique_id}_{filename}"
        filepath = os.path.join(settings.UPLOAD_DIR, safe_name)

        with open(filepath, "wb") as f:
            f.write(file_bytes)

        logger.info(f"Saved uploaded audio file to {filepath} ({len(file_bytes)} bytes)")
        return filepath

    @staticmethod
    def process_and_inspect_audio(filepath_or_bytes, target_sr: int = 22050):
        """
        Load audio signal and return array, sample rate, and duration.
        """
        y, sr, duration = load_audio_signal(filepath_or_bytes, target_sr=target_sr)
        return y, sr, duration

    @staticmethod
    def delete_audio_file(filepath: str) -> bool:
        if os.path.exists(filepath):
            try:
                os.remove(filepath)
                logger.info(f"Deleted audio file: {filepath}")
                return True
            except Exception as e:
                logger.error(f"Failed to delete audio file {filepath}: {e}")
                return False
        return False
