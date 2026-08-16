import os
import joblib
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

from app.ml.preprocessing import extract_frame_features
from app.utils.audio_utils import generate_synthetic_audio
from app.core.config import settings
from app.core.logging import logger


def generate_dataset(num_samples_per_class: int = 150, sample_rate: int = 22050):
    """
    Generate synthetic audio frames for training speech, noise, and silence classifier.
    Labels: 0 = silence, 1 = speech, 2 = noise
    """
    X = []
    y = []

    logger.info(f"Generating synthetic dataset with {num_samples_per_class} samples per class...")

    # Class 0: Silence
    for _ in range(num_samples_per_class):
        chunk = generate_synthetic_audio(duration=0.5, sample_rate=sample_rate, mode="silence")
        feats = extract_frame_features(chunk, sr=sample_rate)
        X.append(feats)
        y.append(0)

    # Class 1: Speech
    for _ in range(num_samples_per_class):
        chunk = generate_synthetic_audio(duration=0.5, sample_rate=sample_rate, mode="speech")
        feats = extract_frame_features(chunk, sr=sample_rate)
        X.append(feats)
        y.append(1)

    # Class 2: Noise
    for _ in range(num_samples_per_class):
        chunk = generate_synthetic_audio(duration=0.5, sample_rate=sample_rate, mode="noise")
        feats = extract_frame_features(chunk, sr=sample_rate)
        X.append(feats)
        y.append(2)

    return np.array(X), np.array(y)


def train_and_evaluate_models(X, y):
    """
    Train Logistic Regression and Random Forest models, evaluate metrics,
    select best performer based on macro F1 score.
    """
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    models = {
        "LogisticRegression": Pipeline([
            ('scaler', StandardScaler()),
            ('clf', LogisticRegression(max_iter=1000, random_state=42))
        ]),
        "RandomForest": Pipeline([
            ('scaler', StandardScaler()),
            ('clf', RandomForestClassifier(n_estimators=100, random_state=42))
        ])
    }

    best_f1 = -1.0
    best_pipeline = None
    best_name = ""
    results_summary = {}

    for name, pipeline in models.items():
        logger.info(f"Training model: {name}...")
        pipeline.fit(X_train, y_train)
        y_pred = pipeline.predict(X_test)

        acc = accuracy_score(y_test, y_pred)
        prec = precision_score(y_test, y_pred, average="macro", zero_division=0)
        rec = recall_score(y_test, y_pred, average="macro", zero_division=0)
        f1 = f1_score(y_test, y_pred, average="macro", zero_division=0)
        cm = confusion_matrix(y_test, y_pred).tolist()

        logger.info(f"[{name}] Accuracy: {acc:.4f} | Precision: {prec:.4f} | Recall: {rec:.4f} | F1: {f1:.4f}")
        results_summary[name] = {
            "accuracy": float(acc),
            "precision": float(prec),
            "recall": float(rec),
            "f1_score": float(f1),
            "confusion_matrix": cm
        }

        if f1 > best_f1:
            best_f1 = f1
            best_pipeline = pipeline
            best_name = name

    logger.info(f"Selected best classifier: {best_name} with F1-Score: {best_f1:.4f}")
    return best_pipeline, best_name, results_summary


def train_and_save_model(model_path: str = None) -> str:
    if model_path is None:
        model_path = settings.MODEL_PATH

    os.makedirs(os.path.dirname(model_path), exist_ok=True)
    X, y = generate_dataset(num_samples_per_class=120)
    best_pipeline, best_name, results = train_and_evaluate_models(X, y)

    payload = {
        "pipeline": best_pipeline,
        "model_name": best_name,
        "label_mapping": {0: "silence", 1: "speech", 2: "noise"},
        "metrics": results
    }

    joblib.dump(payload, model_path)
    logger.info(f"Saved trained model artifact to {model_path}")
    return model_path


if __name__ == "__main__":
    train_and_save_model()
