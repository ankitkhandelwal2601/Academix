"""
Train the Module 2 learning-profile model and save ``learning_model.pkl``.

Steps:
1. Generate a synthetic topic-level dataset (>= 100 records) with the fields
   student_id, subject, topic, quiz_score, assignment_score, exam_score,
   attempt_count, avg_score, weak_label (if the CSV does not exist yet).
2. Build one feature vector per student: average quiz / assignment / exam
   score and the percentage of weak topics.
3. Fit K-Means (3 clusters) and map clusters to learner profiles by their
   average score (lowest -> foundational, highest -> consistent).
4. Store per-topic class averages as baselines for the gap rule.

Usage (from backend/):
    venv\\Scripts\\python.exe scripts/train_learning_model.py
"""

from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.services.ml_learning_model import FEATURE_NAMES  # noqa: E402
from app.services.weak_area_detection import (  # noqa: E402
    WEAK_GAP_THRESHOLD,
    WEAK_SCORE_THRESHOLD,
)
from scripts.learning_catalog_data import CATALOG  # noqa: E402

DATA_DIR = BACKEND_ROOT / "data"
CSV_PATH = DATA_DIR / "student_performance.csv"
MODEL_DIR = BACKEND_ROOT / "app" / "models"
MODEL_PATH = MODEL_DIR / "learning_model.pkl"
METRICS_PATH = MODEL_DIR / "learning_model_metrics.json"

RANDOM_STATE = 42
N_CLUSTERS = 3
SYNTHETIC_STUDENTS = 40
TOPICS_PER_STUDENT = 5
DIFFICULTY_OFFSET = {"easy": 6.0, "medium": 0.0, "hard": -6.0}
PROFILE_ORDER = ("foundational", "developing", "consistent")


def _topic_catalog() -> list[tuple[str, str, str]]:
    return [
        (subject["code"], topic["name"], topic["difficulty"])
        for subject in CATALOG
        for topic in subject["topics"]
    ]


def _ensure_training_csv(*, regenerate: bool = False) -> Path:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if regenerate and CSV_PATH.is_file():
        CSV_PATH.unlink()
    if CSV_PATH.is_file():
        return CSV_PATH

    rng = np.random.default_rng(RANDOM_STATE)
    topics = _topic_catalog()
    rows = []
    for student_id in range(1, SYNTHETIC_STUDENTS + 1):
        ability = float(rng.normal(62, 14))
        for index in rng.choice(len(topics), size=TOPICS_PER_STUDENT, replace=False):
            subject, topic, difficulty = topics[int(index)]
            base = ability + DIFFICULTY_OFFSET[difficulty] + float(rng.normal(0, 10))
            quiz, assignment, exam = (
                float(np.clip(base + rng.normal(0, 5), 0, 100)) for _ in range(3)
            )
            rows.append(
                {
                    "student_id": student_id,
                    "subject": subject,
                    "topic": topic,
                    "quiz_score": round(quiz, 1),
                    "assignment_score": round(assignment, 1),
                    "exam_score": round(exam, 1),
                    "attempt_count": int(rng.integers(1, 9)),
                }
            )

    frame = pd.DataFrame(rows)
    frame["avg_score"] = (
        frame[["quiz_score", "assignment_score", "exam_score"]].mean(axis=1).round(1)
    )
    topic_mean = frame.groupby(["subject", "topic"])["avg_score"].transform("mean")
    frame["weak_label"] = (
        (frame["avg_score"] < WEAK_SCORE_THRESHOLD)
        | ((frame["avg_score"] - topic_mean) < WEAK_GAP_THRESHOLD)
    ).astype(int)
    frame.to_csv(CSV_PATH, index=False)
    return CSV_PATH


def _student_features(frame: pd.DataFrame) -> pd.DataFrame:
    grouped = frame.groupby("student_id")
    return pd.DataFrame(
        {
            "avg_quiz": grouped["quiz_score"].mean(),
            "avg_assignment": grouped["assignment_score"].mean(),
            "avg_exam": grouped["exam_score"].mean(),
            "weak_topic_percent": grouped["weak_label"].mean() * 100,
        }
    )[list(FEATURE_NAMES)]


def train_and_save_model(*, regenerate_data: bool = False) -> dict:
    csv_path = _ensure_training_csv(regenerate=regenerate_data)
    frame = pd.read_csv(csv_path)
    features = _student_features(frame)
    x_data = features.to_numpy()

    model = KMeans(n_clusters=N_CLUSTERS, n_init=10, random_state=RANDOM_STATE)
    labels = model.fit_predict(x_data)

    overall_by_cluster = model.cluster_centers_[:, :3].mean(axis=1)
    ordered = np.argsort(overall_by_cluster)
    cluster_profiles = {
        int(cluster): profile for cluster, profile in zip(ordered, PROFILE_ORDER)
    }

    topic_baselines = {
        f"{subject}::{topic}": round(float(value), 1)
        for (subject, topic), value in frame.groupby(["subject", "topic"])[
            "avg_score"
        ].mean().items()
    }
    silhouette = round(float(silhouette_score(x_data, labels)), 3)

    bundle = {
        "model": model,
        "feature_names": list(FEATURE_NAMES),
        "n_clusters": N_CLUSTERS,
        "cluster_profiles": cluster_profiles,
        "topic_baselines": topic_baselines,
        "silhouette_score": silhouette,
        "training_students": int(len(features)),
        "training_rows": int(len(frame)),
        "trained_at": datetime.now(timezone.utc).isoformat(),
    }
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(bundle, MODEL_PATH)

    metrics = {
        "algorithm": "K-Means",
        "n_clusters": N_CLUSTERS,
        "silhouette_score": silhouette,
        "training_students": bundle["training_students"],
        "training_rows": bundle["training_rows"],
        "cluster_centers": {
            cluster_profiles[int(cluster)]: dict(
                zip(FEATURE_NAMES, np.round(center, 1).tolist())
            )
            for cluster, center in enumerate(model.cluster_centers_)
        },
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    return metrics


def ensure_learning_model_trained() -> bool:
    """Train the model if it has not been saved yet. Returns True if it trained."""
    if MODEL_PATH.is_file():
        return False
    train_and_save_model()
    return True


if __name__ == "__main__":
    print(json.dumps(train_and_save_model(regenerate_data="--regenerate" in sys.argv), indent=2))
