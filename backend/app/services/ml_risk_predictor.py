from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from app.services.academic_metrics_service import _attendance_percent

MODEL_PATH = (
    Path(__file__).resolve().parent.parent / "models" / "risk_model.pkl"
)
FEATURE_NAMES = (
    "attendance_percent",
    "avg_marks",
    "assignment_delay_count",
    "marks_trend",
    "past_failures",
)

_model_bundle = None


def _load_bundle():
    global _model_bundle
    if _model_bundle is not None:
        return _model_bundle
    if not MODEL_PATH.is_file():
        return None
    _model_bundle = joblib.load(MODEL_PATH)
    return _model_bundle


def model_is_ready():
    return _load_bundle() is not None


def get_model_metadata():
    bundle = _load_bundle()
    if not bundle:
        return None
    return {
        "algorithm": bundle.get("algorithm", "RandomForestClassifier"),
        "feature_names": bundle.get("feature_names", list(FEATURE_NAMES)),
        "metrics": bundle.get("metrics"),
        "trained_at": bundle.get("trained_at"),
        "training_rows": bundle.get("training_rows"),
    }


def metrics_to_feature_vector(metrics):
    attendance = metrics.get("attendance_percent")
    if attendance is None:
        attendance = _attendance_percent(
            metrics.get("total_classes"),
            metrics.get("attended_classes"),
        )
    avg_marks = metrics.get("avg_marks")
    if avg_marks is None:
        avg_marks = 0.0
    delays = int(metrics.get("assignment_delay_count") or 0)
    trend = float(metrics.get("marks_trend") or 0)
    failures = int(metrics.get("past_failures") or 0)

    return np.array(
        [
            [
                float(attendance),
                float(avg_marks),
                float(delays),
                float(trend),
                float(failures),
            ]
        ],
        dtype=np.float64,
    )


def predict_high_risk_probability(metrics):
    """
    Returns probability of high academic risk in [0, 1], or None if model missing.
    """
    bundle = _load_bundle()
    if not bundle:
        return None

    model = bundle["model"]
    features = metrics_to_feature_vector(metrics)
    frame = pd.DataFrame(features, columns=list(FEATURE_NAMES))
    proba = model.predict_proba(frame)[0]
    classes = list(model.classes_)
    if 1 in classes:
        high_index = classes.index(1)
        return float(proba[high_index])
    if len(proba) == 1:
        return float(proba[0])
    return float(proba[-1])


def predict_risk_score_percent(metrics):
    """
    ML risk score 0–100 from P(high risk).
    """
    probability = predict_high_risk_probability(metrics)
    if probability is None:
        return None
    return round(probability * 100.0, 1)


def reload_model():
    global _model_bundle
    _model_bundle = None
    return _load_bundle()