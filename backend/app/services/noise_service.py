import numpy as np
import librosa
from typing import Dict, Any


class NoiseService:
    @staticmethod
    def analyze_noise(y: np.ndarray, sr: int = 22050) -> Dict[str, Any]:
        """
        Estimate acoustic noise metrics:
        - SNR in dB (Signal-to-Noise Ratio)
        - Noise floor level
        - Spectral Flatness
        - Noise Score (0-100 where higher is cleaner audio)
        """
        if len(y) == 0:
            return {"snr_db": 0.0, "noise_floor": 0.0, "spectral_flatness": 0.0, "noise_score": 50.0}

        # Energy per frame
        frame_len = int(sr * 0.03) # 30ms frames
        hop_len = int(sr * 0.01)   # 10ms hop
        rms_frames = librosa.feature.rms(y=y, frame_length=frame_len, hop_length=hop_len)[0]

        if len(rms_frames) == 0:
            return {"snr_db": 0.0, "noise_floor": 0.0, "spectral_flatness": 0.0, "noise_score": 50.0}

        # Estimate noise floor from bottom 10th percentile energy frames
        sorted_rms = np.sort(rms_frames)
        bottom_10_count = max(1, int(len(sorted_rms) * 0.10))
        noise_floor = float(np.mean(sorted_rms[:bottom_10_count]))

        # Peak / signal energy from top 10%
        top_10_count = max(1, int(len(sorted_rms) * 0.10))
        signal_level = float(np.mean(sorted_rms[-top_10_count:]))

        # Calculate SNR (dB)
        eps = 1e-7
        snr_ratio = (signal_level + eps) / (noise_floor + eps)
        snr_db = float(10 * np.log10(snr_ratio))
        snr_db = max(-10.0, min(50.0, snr_db))

        # Spectral Flatness (higher flatness = more noise-like, lower = more tonal/speech)
        flatness = librosa.feature.spectral_flatness(y=y)[0]
        mean_flatness = float(np.mean(flatness))

        # Convert SNR dB to 0-100 Noise Score (SNR 30+ dB = 100%, <0 dB = 0%)
        noise_score = float(np.clip((snr_db / 35.0) * 100.0, 0.0, 100.0))

        return {
            "snr_db": round(snr_db, 2),
            "noise_floor": round(noise_floor, 6),
            "spectral_flatness": round(mean_flatness, 4),
            "noise_score": round(noise_score, 1)
        }
