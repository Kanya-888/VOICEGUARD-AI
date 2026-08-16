import os
import re
from typing import Tuple
from fastapi import UploadFile, HTTPException, status
from app.core.config import settings


def sanitize_filename(filename: str) -> str:
    """Sanitize uploaded filenames to prevent directory traversal or unsafe characters."""
    clean_name = os.path.basename(filename)
    clean_name = re.sub(r'[^a-zA-Z0-9_\-\.]', '_', clean_name)
    if not clean_name:
        clean_name = "uploaded_audio.wav"
    return clean_name


def validate_audio_file(file: UploadFile, file_bytes: bytes) -> Tuple[str, str]:
    """
    Validate file extension, size, and basic headers.
    Returns (clean_filename, extension).
    """
    if not file.filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file has no filename.")

    clean_name = sanitize_filename(file.filename)
    ext = clean_name.split(".")[-1].lower() if "." in clean_name else ""

    if ext not in settings.ALLOWED_EXTENSIONS and ext != "webm":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file extension '{ext}'. Allowed extensions: {', '.join(settings.ALLOWED_EXTENSIONS)}"
        )

    # File size validation
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(file_bytes) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File size exceeds maximum allowed limit of {settings.MAX_UPLOAD_SIZE_MB} MB."
        )

    if len(file_bytes) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty (0 bytes)."
        )

    return clean_name, ext
