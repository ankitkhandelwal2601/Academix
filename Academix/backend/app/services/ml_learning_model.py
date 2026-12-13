"""
Module 2 learning-profile model (K-Means) loader and predictor.

The model groups students by performance pattern. Cluster centres are mapped
to three learner profiles when the model is trained (see
``scripts/train_learning_model.py``). The bundle also stores per-topic class
averages from the training dataset, used as a baseline when a college has too
few students on a topic.
"""

from __future__ import annotations

from pathlib import Path

import joblib

MODEL_PATH = Path(__file__).resolve().parent.parent / "models" / "learning_model.pkl"

FEATURE_NAMES = ("avg_quiz", "avg_assignment", "avg_exam", "weak_topic_percent")

PROFILE_DETAILS = {
    "foundational": {
        "label": "Needs foundational support",
        "description": (
            "Scores are low across several topics. Rebuild the fundamentals first "
            "and check in with your mentor regularly."
        ),
    },
    "developing": {
        "label": "Developing learner",
        "description": (
            "Mixed performance with clear strengths and gaps. Targeted practice "
            "on your weak topics will move you up."
        ),
    },
    "consistent": {
        "label": "Consistent performer",
        "description": (
            "Strong overall performance. Focus only on the few weak topics and "
            "keep your current routine."
        ),
    },
}

_bundle: dict | None = None


def _load_bundle() -> dict | None:
    global _bundle
    if _bundle is not None:
        return _bundle
    if not MODEL_PATH.is_file():
        return None
    _bundle = joblib.load(MODEL_PATH)
    return _bundle


def reload_model() -> None:
    """Drop the cached bundle so the next call re-reads the file from disk."""
    global _bundle
    _bundle = None
    _load_bundle()


def learning_model_ready() -> bool:
    """Return True when a trained learning model is available."""
    return _load_bundle() is not None


def get_topic_baselines() -> dict[str, float]:
    """Return dataset class averages keyed by ``subject_code::topic_name``."""
    bundle = _load_bundle()
    if bundle is None:
        return {}
    return dict(bundle.get("topic_baselines") or {})


def predict_profile_key(features: list[float]) -> str | None:
    """
    Predict the learner profile key for ordered ``FEATURE_NAMES`` values.

    Returns None when no trained model is available.
    """
    bundle = _load_bundle()
    if bundle is None:
        return None
    cluster = int(bundle["model"].predict([features])[0])
    return bundle["cluster_profiles"].get(cluster)


def rule_based_profile_key(mean_score: float) -> str:
    """Fallback profile when the model is unavailable."""
    if mean_score < 50:
        return "foundational"
    if mean_score < 70:
        return "developing"
    return "consistent"


def get_learning_model_info() -> dict:
    """Return training metadata for diagnostics."""
    bundle = _load_bundle()
    if bundle is None:
        return {"ready": False}
    return {
        "ready": True,
        "algorithm": "K-Means",
        "n_clusters": bundle.get("n_clusters"),
        "trained_at": bundle.get("trained_at"),
        "training_students": bundle.get("training_students"),
        "training_rows": bundle.get("training_rows"),
        "silhouette_score": bundle.get("silhouette_score"),
    }
