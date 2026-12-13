"""
CLI: predict risk from feature values or a student id in the local DB.

Examples (from backend/):
  venv\\Scripts\\python.exe scripts/predict_risk.py --attendance 45 --marks 38 --delays 8 --trend -12 --failures 2
  venv\\Scripts\\python.exe scripts/predict_risk.py --student-id 4
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.services.risk_prediction_service import build_risk_payload_for_student
from app.services.ml_risk_predictor import metrics_to_feature_vector, predict_risk_score_percent
from scripts.train_risk_model import ensure_risk_model_trained


def main():
    parser = argparse.ArgumentParser(description="Academic risk ML prediction")
    parser.add_argument("--student-id", type=int)
    parser.add_argument("--attendance", type=float)
    parser.add_argument("--marks", type=float)
    parser.add_argument("--delays", type=int, default=0)
    parser.add_argument("--trend", type=float, default=0)
    parser.add_argument("--failures", type=int, default=0)
    args = parser.parse_args()

    ensure_risk_model_trained()

    if args.student_id:
        payload = build_risk_payload_for_student(args.student_id)
        print(json.dumps(payload, indent=2))
        return

    if args.attendance is None or args.marks is None:
        parser.error("Provide --student-id or both --attendance and --marks.")

    metrics = {
        "attendance_percent": args.attendance,
        "avg_marks": args.marks,
        "assignment_delay_count": args.delays,
        "marks_trend": args.trend,
        "past_failures": args.failures,
    }
    score = predict_risk_score_percent(metrics)
    print(
        json.dumps(
            {"features": metrics, "risk_score_percent": score},
            indent=2,
        )
    )


if __name__ == "__main__":
    main()