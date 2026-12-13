"""AI decision layer: map ML risk level to intervention recommendations (Module 1)."""

from app.services.academic_metrics_service import _attendance_percent

# Aligned with faculty Academic data (low attendance highlighting at 75%).
ATTENDANCE_CRITICAL_BELOW = 40.0
ATTENDANCE_CONCERN_BELOW = 75.0
AVG_MARKS_CRITICAL_BELOW = 40.0
AVG_MARKS_CONCERN_BELOW = 50.0
ASSIGNMENT_DELAYS_MEDIUM_AT = 5
PAST_FAILURES_MEDIUM_AT = 2

SCORE_FLOOR_MEDIUM = 41.0
SCORE_FLOOR_HIGH = 71.0


def _attendance_percent_from_metrics(metrics):
    attendance = metrics.get("attendance_percent")
    if attendance is not None:
        return float(attendance)
    return float(
        _attendance_percent(
            metrics.get("total_classes"),
            metrics.get("attended_classes"),
        )
    )


def policy_minimum_risk_score(metrics):
    """
    Minimum risk score (0–100) from academic policy when ML understates danger.
    """
    if not metrics:
        return 0.0

    floor = 0.0
    attendance = _attendance_percent_from_metrics(metrics)
    if attendance < ATTENDANCE_CRITICAL_BELOW:
        floor = max(floor, SCORE_FLOOR_HIGH)
    elif attendance < ATTENDANCE_CONCERN_BELOW:
        floor = max(floor, SCORE_FLOOR_MEDIUM)

    avg_marks = metrics.get("avg_marks")
    if avg_marks is not None:
        avg_value = float(avg_marks)
        if avg_value < AVG_MARKS_CRITICAL_BELOW:
            floor = max(floor, SCORE_FLOOR_HIGH)
        elif avg_value < AVG_MARKS_CONCERN_BELOW:
            floor = max(floor, SCORE_FLOOR_MEDIUM)

    delays = int(metrics.get("assignment_delay_count") or 0)
    if delays >= ASSIGNMENT_DELAYS_MEDIUM_AT:
        floor = max(floor, SCORE_FLOOR_MEDIUM)

    failures = int(metrics.get("past_failures") or 0)
    if failures >= PAST_FAILURES_MEDIUM_AT:
        floor = max(floor, SCORE_FLOOR_MEDIUM)

    return floor


def apply_policy_risk_floor(ml_score, metrics):
    if ml_score is None:
        return None
    ml_value = max(0.0, min(100.0, round(float(ml_score), 1)))
    policy_floor = policy_minimum_risk_score(metrics)
    return max(ml_value, policy_floor)


def risk_level_from_score(score):
    value = max(0, min(100, int(round(float(score)))))
    if value <= 40:
        return "Low"
    if value <= 70:
        return "Medium"
    return "High"


def get_intervention_actions(risk_level):
    level = (risk_level or "").strip().title()
    if level == "High":
        return [
            "Alert faculty immediately",
            "Schedule counseling session",
            "Generate urgent study plan for weakest subjects",
            "Monitor weekly progress",
        ]
    if level == "Medium":
        return [
            "Notify student via dashboard",
            "Suggest weekly study plan",
            "Recommend practice exercises",
            "Monitor attendance closely",
        ]
    return [
        "Continue regular monitoring",
        "No immediate alert required",
        "Encourage consistent performance",
    ]


def build_ai_decision(student_name, risk_score, risk_level, factors):
    return {
        "student_name": student_name,
        "risk_score": risk_score,
        "risk_level": risk_level,
        "factors": factors,
        "ai_actions": get_intervention_actions(risk_level),
    }