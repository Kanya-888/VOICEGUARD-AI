import numpy as np
import librosa


def extract_frame_features(y_frame: np.ndarray, sr: int = 22050) -> np.ndarray:
    """
    Extract audio feature vector for a single frame or chunk.
    Features extracted:
    - 13 MFCCs (mean & std) = 26
    - RMS Energy (mean & std) = 2
    - Zero Crossing Rate (mean & std) = 2
    - Spectral Centroid (mean & std) = 2
    - Spectral Bandwidth (mean & std) = 2
    - Spectral Rolloff (mean & std) = 2
    Total features: 36 dimensions.
    """
    if len(y_frame) < 512:
        # Pad short frame to at least 512 samples
        y_frame = np.pad(y_frame, (0, max(0, 512 - len(y_frame))), mode="constant")

    # 1. MFCC
    mfcc = librosa.feature.mfcc(y=y_frame, sr=sr, n_mfcc=13)
    mfcc_mean = np.mean(mfcc, axis=1)
    mfcc_std = np.std(mfcc, axis=1)

    # 2. RMS Energy
    rms = librosa.feature.rms(y=y_frame)
    rms_mean = np.mean(rms)
    rms_std = np.std(rms)

    # 3. Zero Crossing Rate
    zcr = librosa.feature.zero_crossing_rate(y=y_frame)
    zcr_mean = np.mean(zcr)
    zcr_std = np.std(zcr)

    # 4. Spectral Centroid
    sc = librosa.feature.spectral_centroid(y=y_frame, sr=sr)
    sc_mean = np.mean(sc)
    sc_std = np.std(sc)

    # 5. Spectral Bandwidth
    sb = librosa.feature.spectral_bandwidth(y=y_frame, sr=sr)
    sb_mean = np.mean(sb)
    sb_std = np.std(sb)

    # 6. Spectral Rolloff
    sro = librosa.feature.spectral_rolloff(y=y_frame, sr=sr)
    sro_mean = np.mean(sro)
    sro_std = np.std(sro)

    features = np.hstack([
        mfcc_mean, mfcc_std,
        [rms_mean, rms_std],
        [zcr_mean, zcr_std],
        [sc_mean, sc_std],
        [sb_mean, sb_std],
        [sro_mean, sro_std]
    ])

    return features.astype(np.float32)
