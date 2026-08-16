import numpy as np
from typing import Dict, Any
from app.core.config import settings


class ScoringService:
    @staticmethod
    def calculate_voice_quality_score(
        speech_percentage: float,
        silence_percentage: float,
        noise_percentage: float,
        snr_db: float,
        rms_std: float,
        zcr_mean: float,
        custom_weights: Dict[str, float] = None
    ) -> Dict[str, Any]:
        """
        Calculates a transparent 0-100 Voice Quality Score based on signal processing engineering metrics.

        Components (Default Weights):
        1. Speech Clarity (30%): Proportion of active speech vs background noise.
        2. Noise Quality (25%): SNR (Signal-to-Noise Ratio) normalized 0-100.
        3. Signal Quality / Dynamic Range (15%): Energy variation without saturation.
        4. Speech Stability (20%): Consistency of zero-crossing and energy envelope.
        5. Silence Balance (10%): Optimal natural silence ratio (10-30%).

        Categories:
        - 90-100: Excellent
        - 75-89: Good
        - 60-74: Fair
        - 0-59: Needs Improvement
        """
        weights = {
            "speech_clarity": settings.WEIGHT_SPEECH_CLARITY,
            "noise_snr": settings.WEIGHT_NOISE_SNR,
            "speech_stability": settings.WEIGHT_SPEECH_STABILITY,
            "dynamic_range": settings.WEIGHT_DYNAMIC_RANGE,
            "silence_ratio": settings.WEIGHT_SILENCE_RATIO
        }

        if custom_weights:
            weights.update(custom_weights)

        # 1. Speech Clarity Score (0-100)
        # Higher speech ratio with minimal noise gives high clarity
        speech_clarity_score = float(np.clip((speech_percentage / (speech_percentage + noise_percentage + 1e-5)) * 100.0, 0, 100))

        # 2. Noise SNR Score (0-100)
        # SNR 30dB+ = 100, 0dB = 0
        noise_snr_score = float(np.clip((snr_db / 35.0) * 100.0, 0, 100))

        # 3. Speech Stability Score (0-100)
        # ZCR around 0.05-0.15 is typical for clear voiced speech; extremely high ZCR indicates hiss/hissing
        zcr_penalty = max(0.0, (zcr_mean - 0.20) * 200.0)
        speech_stability_score = float(np.clip(100.0 - zcr_penalty, 0, 100))

        # 4. Dynamic Range Score (0-100)
        # Standard deviation of RMS indicates vocal dynamics without mono flatness
        dynamic_range_score = float(np.clip(rms_std * 2000.0, 10, 100))

        # 5. Silence Ratio Balance (0-100)
        # Healthy conversational speech has 10% to 30% natural silence/pauses
        if 10.0 <= silence_percentage <= 35.0:
            silence_balance_score = 100.0
        elif silence_percentage < 10.0:
            silence_balance_score = float(silence_percentage * 10.0)
        else:
            silence_balance_score = float(max(0.0, 100.0 - (silence_percentage - 35.0) * 2.0))

        # Calculate total weighted score
        total_score = (
            speech_clarity_score * weights["speech_clarity"] +
            noise_snr_score * weights["noise_snr"] +
            speech_stability_score * weights["speech_stability"] +
            dynamic_range_score * weights["dynamic_range"] +
            silence_balance_score * weights["silence_ratio"]
        )

        final_score = round(float(np.clip(total_score, 0.0, 100.0)), 1)

        # Map to Category
        if final_score >= 90.0:
            category = "Excellent"
            explanation = "Exceptional audio signal clarity, low ambient noise floor, and balanced speech acoustics."
        elif final_score >= 75.0:
            category = "Good"
            explanation = "Clear speech signal with mild background acoustic ambient noise."
        elif final_score >= 60.0:
            category = "Fair"
            explanation = "Noticeable ambient noise, clipping risk, or unbalanced silence pauses detected."
        else:
            category = "Needs Improvement"
            explanation = "High acoustic background noise, low signal-to-noise ratio, or degraded audio dynamics."

        return {
            "score": final_score,
            "category": category,
            "explanation": explanation,
            "component_scores": {
                "Speech Clarity": round(speech_clarity_score, 1),
                "Noise SNR": round(noise_snr_score, 1),
                "Speech Stability": round(speech_stability_score, 1),
                "Dynamic Range": round(dynamic_range_score, 1),
                "Silence Balance": round(silence_balance_score, 1)
            },
            "disclaimer": (
                "VoiceGuard AI quality scores and acoustic analytics are engineering signal processing metrics "
                "and machine learning predictions. They do NOT constitute medical or psychological diagnoses."
            )
        }
