import pytest
from app.services.scoring_service import ScoringService


def test_scoring_service_excellent():
    result = ScoringService.calculate_voice_quality_score(
        speech_percentage=85.0,
        silence_percentage=15.0,
        noise_percentage=0.0,
        snr_db=32.0,
        rms_std=0.05,
        zcr_mean=0.05
    )
    assert 90.0 <= result["score"] <= 100.0
    assert result["category"] == "Excellent"
    assert "disclaimer" in result
    assert len(result["component_scores"]) == 5


def test_scoring_service_needs_improvement():
    result = ScoringService.calculate_voice_quality_score(
        speech_percentage=20.0,
        silence_percentage=10.0,
        noise_percentage=70.0,
        snr_db=2.0,
        rms_std=0.001,
        zcr_mean=0.35
    )
    assert result["score"] < 60.0
    assert result["category"] == "Needs Improvement"


def test_scoring_service_bounds():
    result = ScoringService.calculate_voice_quality_score(
        speech_percentage=100.0,
        silence_percentage=0.0,
        noise_percentage=0.0,
        snr_db=50.0,
        rms_std=0.1,
        zcr_mean=0.02
    )
    assert 0.0 <= result["score"] <= 100.0
