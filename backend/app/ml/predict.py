import os
import joblib
import numpy as np
from typing import Dict, Any, Tuple

from app.ml.preprocessing import extract_frame_features
from app.ml.train import train_and_save_model
from app.core.config import settings
from app.core.logging import logger

_MODEL_CACHE = None


def load_model():
    global _MODEL_CACHE
    if _MODEL_CACHE is not None:
        return _MODEL_CACHE

    model_path = settings.MODEL_PATH
    if not os.path.exists(model_path):
        logger.info(f"Model file not found at {model_path}. Training initial classifier...")
        train_and_save_model(model_path)

    try:
        payload = joblib.load(model_path)
        _MODEL_CACHE = payload
        logger.info(f"Loaded classifier '{payload.get('model_name')}' successfully.")
        return _MODEL_CACHE
    except Exception as e:
        logger.error(f"Failed to load model file: {e}. Retraining...")
        train_and_save_model(model_path)
        _MODEL_CACHE = joblib.load(model_path)
        return _MODEL_CACHE


def predict_frame(y_frame: np.ndarray, sr: int = 22050) -> Tuple[str, float]:
    """
    Predict label ('speech', 'noise', 'silence') and confidence for a given audio frame array.
    """
    model_data = load_model()
    pipeline = model_data["pipeline"]
    label_mapping = model_data.get("label_mapping", {0: "silence", 1: "speech", 2: "noise"})

    features = extract_frame_features(y_frame, sr=sr).reshape(1, -1)
    
    probs = pipeline.predict_proba(features)[0]
    pred_class_idx = int(np.argmax(probs))
    confidence = float(probs[pred_class_idx])
    label = label_mapping.get(pred_class_idx, "silence")

    return label, confidence


def classify_audio_segments(y: np.ndarray, sr: int = 22050, frame_duration: float = 0.5):
    """
    Divide continuous audio array into frame windows of `frame_duration` seconds,
    run prediction on each window, and return list of segments.
    """
    frame_samples = int(sr * frame_duration)
    total_samples = len(y)

    segments = []
    if total_samples == 0:
        return segments

    start_idx = 0
    while start_idx < total_samples:
        end_idx = min(start_idx + frame_samples, total_samples)
        chunk = y[start_idx:end_idx]

        if len(chunk) < 256:
            break

        start_time = float(start_idx / sr)
        end_time = float(end_idx / sr)

        label, confidence = predict_frame(chunk, sr=sr)

        segments.append({
            "start_time": round(start_time, 2),
            "end_time": round(end_time, 2),
            "prediction": label,
            "confidence": round(confidence, 4)
        })

        start_idx = end_idx

    return segments
