"""
Train Module 1 academic risk model (Random Forest) and save risk_model.pkl.

Usage (from backend/):
    venv\\Scripts\\python.exe scripts/train_risk_model.py
"""

from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

DATA_DIR = BACKEND_ROOT / "data"
CSV_PATH = DATA_DIR / "student_data.csv"
MODEL_DIR = BACKEND_ROOT / "app" / "models"
MODEL_PATH = MODEL_DIR / "risk_model.pkl"

FEATURE_COLUMNS = [
    "attendance_percent",
    "avg_marks",
    "assignment_delay_count",
    "marks_trend",
    "past_failures",
]
TARGET_COLUMN = "risk_label"
RANDOM_STATE = 42


def _ensure_training_csv(*, regenerate=False):
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if regenerate and CSV_PATH.is_file():
        CSV_PATH.unlink()
    if CSV_PATH.is_file():
        return CSV_PATH

    rng = np.random.default_rng(RANDOM_STATE)
    rows = []
    for student_id in range(1, 151):
        attendance_percent = float(rng.uniform(35, 98))
        avg_marks = float(rng.uniform(25, 95))
        assignment_delay_count = int(rng.integers(0, 12))
        marks_trend = float(rng.uniform(-18, 15))
        past_failures = int(rng.integers(0, 4))

        risk_signal = (
            (100 - attendance_percent) * 0.28
            + (100 - avg_marks) * 0.32
            + min(assignment_delay_count * 5, 25) * 0.22
            + max(0.0, -marks_trend) * 1.2 * 0.1
            + past_failures * 8 * 0.08
            + rng.normal(0, 4)
        )
        risk_label = 1 if risk_signal >= 42 else 0

        rows.append(
            {
                "student_id": student_id,
                "attendance_percent": round(attendance_percent, 2),
                "avg_marks": round(avg_marks, 2),
                "assignment_delay_count": assignment_delay_count,
                "marks_trend": round(marks_trend, 2),
                "past_failures": past_failures,
                "risk_label": risk_label,
            }
        )

    frame = pd.DataFrame(rows)
    frame.to_csv(CSV_PATH, index=False)
    return CSV_PATH


def _load_dataset(*, regenerate=False):
    csv_path = _ensure_training_csv(regenerate=regenerate)
    frame = pd.read_csv(csv_path)
    frame = frame.drop_duplicates()
    frame = frame.dropna(subset=FEATURE_COLUMNS + [TARGET_COLUMN])
    return frame


def train_and_save_model(*, regenerate_data=False):
    frame = _load_dataset(regenerate=regenerate_data)
    if len(frame) < 20:
        raise RuntimeError("Training dataset is too small.")

    x_data = frame[FEATURE_COLUMNS]
    y_data = frame[TARGET_COLUMN].astype(int)

    (
        x_train,
        x_test,
        y_train,
        y_test,
    ) = train_test_split(
        x_data,
        y_data,
        test_size=0.2,
        random_state=RANDOM_STATE,
        stratify=y_data,
    )

    forest = RandomForestClassifier(
        n_estimators=120,
        max_depth=8,
        min_samples_leaf=2,
        random_state=RANDOM_STATE,
        class_weight="balanced",
    )
    forest.fit(x_train, y_train)

    y_pred = forest.predict(x_test)
    metrics = {
        "accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
        "precision": round(float(precision_score(y_test, y_pred, zero_division=0)), 4),
        "recall": round(float(recall_score(y_test, y_pred, zero_division=0)), 4),
        "f1_score": round(float(f1_score(y_test, y_pred, zero_division=0)), 4),
        "test_rows": int(len(y_test)),
        "train_rows": int(len(y_train)),
    }

    logistic = LogisticRegression(max_iter=500, random_state=RANDOM_STATE)
    logistic.fit(x_train, y_train)
    baseline_accuracy = round(
        float(accuracy_score(y_test, logistic.predict(x_test))),
        4,
    )
    metrics["logistic_regression_baseline_accuracy"] = baseline_accuracy

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    bundle = {
        "model": forest,
        "algorithm": "RandomForestClassifier",
        "feature_names": FEATURE_COLUMNS,
        "metrics": metrics,
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "training_rows": int(len(frame)),
        "data_path": str(CSV_PATH.relative_to(BACKEND_ROOT)),
    }
    joblib.dump(bundle, MODEL_PATH)

    meta_path = MODEL_DIR / "risk_model_metrics.json"
    meta_path.write_text(json.dumps(metrics, indent=2), encoding="utf-8")

    return bundle


def ensure_risk_model_trained():
    if MODEL_PATH.is_file():
        return MODEL_PATH
    train_and_save_model(regenerate_data=False)
    return MODEL_PATH


if __name__ == "__main__":
    import argparse

    cli = argparse.ArgumentParser()
    cli.add_argument(
        "--regenerate-data",
        action="store_true",
        help="Rebuild student_data.csv before training",
    )
    args = cli.parse_args()
    result = train_and_save_model(regenerate_data=args.regenerate_data)
    print(f"Saved model to {MODEL_PATH}")
    print(json.dumps(result["metrics"], indent=2))