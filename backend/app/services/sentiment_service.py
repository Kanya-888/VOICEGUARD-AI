from typing import Dict, Any


class SentimentService:
    @staticmethod
    def analyze_sentiment(text: str, pitch_mean: float = 0.0, rms_mean: float = 0.0) -> Dict[str, Any]:
        """
        Rule-based sentiment and acoustic tone classification.
        """
        text_lower = text.lower() if text else ""

        positive_words = ["good", "great", "excellent", "clean", "operating", "positive", "clear", "success", "helpful", "happy"]
        urgent_words = ["error", "warning", "critical", "urgent", "noise", "fail", "alert", "bad", "distorted"]

        pos_count = sum(1 for w in positive_words if w in text_lower)
        urg_count = sum(1 for w in urgent_words if w in text_lower)

        if pos_count > urg_count:
            sentiment = "Positive"
            confidence = 0.82
        elif urg_count > pos_count:
            sentiment = "Urgent / Alert"
            confidence = 0.78
        else:
            sentiment = "Neutral / Professional"
            confidence = 0.85

        return {
            "sentiment": sentiment,
            "confidence": confidence
        }
