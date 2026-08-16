import numpy as np
import librosa
from typing import Dict, Any, List


class FeatureService:
    @staticmethod
    def extract_full_features(y: np.ndarray, sr: int = 22050) -> Dict[str, Any]:
        """
        Extract acoustic features from audio signal:
        - MFCC (13)
        - RMS energy
        - Zero Crossing Rate
        - Spectral Centroid
        - Spectral Bandwidth
        - Spectral Rolloff
        Returns dictionary of summary statistics and time contours.
        """
        if len(y) == 0:
            raise ValueError("Cannot extract features from empty audio array.")

        # 1. MFCCs
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
        mfcc_means = np.mean(mfcc, axis=1).tolist()
        mfcc_stds = np.std(mfcc, axis=1).tolist()

        # 2. RMS Energy
        rms = librosa.feature.rms(y=y)[0]
        rms_mean = float(np.mean(rms))
        rms_std = float(np.std(rms))

        # 3. Zero Crossing Rate
        zcr = librosa.feature.zero_crossing_rate(y=y)[0]
        zcr_mean = float(np.mean(zcr))
        zcr_std = float(np.std(zcr))

        # 4. Spectral Centroid
        sc = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
        sc_mean = float(np.mean(sc))
        sc_std = float(np.std(sc))

        # 5. Spectral Bandwidth
        sb = librosa.feature.spectral_bandwidth(y=y, sr=sr)[0]
        sb_mean = float(np.mean(sb))
        sb_std = float(np.std(sb))

        # 6. Spectral Rolloff
        sro = librosa.feature.spectral_rolloff(y=y, sr=sr)[0]
        sro_mean = float(np.mean(sro))
        sro_std = float(np.std(sro))

        # Subsample contours for fast UI chart rendering (max ~100 points)
        num_points = min(100, len(rms))
        indices = np.linspace(0, len(rms) - 1, num_points, dtype=int)
        
        rms_contour = [round(float(rms[i]), 4) for i in indices]
        sc_contour = [round(float(sc[i]), 1) for i in indices]
        zcr_contour = [round(float(zcr[i]), 4) for i in indices]

        return {
            "mfcc_means": [round(val, 4) for val in mfcc_means],
            "mfcc_stds": [round(val, 4) for val in mfcc_stds],
            "rms": {"mean": round(rms_mean, 4), "std": round(rms_std, 4), "contour": rms_contour},
            "zcr": {"mean": round(zcr_mean, 4), "std": round(zcr_std, 4), "contour": zcr_contour},
            "spectral_centroid": {"mean": round(sc_mean, 1), "std": round(sc_std, 1), "contour": sc_contour},
            "spectral_bandwidth": {"mean": round(sb_mean, 1), "std": round(sb_std, 1)},
            "spectral_rolloff": {"mean": round(sro_mean, 1), "std": round(sro_std, 1)}
        }
