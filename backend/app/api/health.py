from fastapi import APIRouter
from app.core.config import settings
from app.ml.predict import load_model

router = APIRouter()


@router.get("/health", summary="Check backend system health")
def health_check():
    model_data = load_model()
    model_name = model_data.get("model_name", "Unknown")

    return {
        "status": "healthy",
        "project": settings.PROJECT_NAME,
        "environment": settings.ENVIRONMENT,
        "ml_model": model_name,
        "version": "1.0.0"
    }
