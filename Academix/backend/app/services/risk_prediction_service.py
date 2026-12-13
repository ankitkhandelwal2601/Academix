from app.database import get_connection
from app.services.academic_metrics_service import (
    _attendance_percent,
    apply_live_marks_to_metrics_record,
    list_metrics_for_mentor,
)
from app.services.ai_decision_service import (
    apply_policy_risk_floor,
    get_intervention_actions,
    risk_level_from_score,
)
from app.services.ml_risk_predictor import (
    get_model_metadata,
    model_is_ready,
    predict_high_risk_probability,
    predict_risk_score_percent,
)


def _format_risk_score(score):
    if score is None:
        return None
    return max(0.0, min(100.0, round(float(score), 1)))


def _metrics_ready_for_prediction(row):
    if not row:
        return False
    total_classes = int(row.get("total_classes") or 0)
    return total_classes > 0 and row.get("avg_marks") is not None


def _heuristic_risk_score(metrics):
    """Fallback only when risk_model.pkl is unavailable."""
    if not metrics:
        return None

    attendance = metrics.get("attendance_percent")
    if attendance is None:
        attendance = _attendance_percent(
            metrics.get("total_classes"),
            metrics.get("attended_classes"),
        )
    avg_marks = metrics.get("avg_marks")
    if avg_marks is None:
        avg_marks = 50.0
    delays = int(metrics.get("assignment_delay_count") or 0)
    trend = float(metrics.get("marks_trend") or 0)
    failures = int(metrics.get("past_failures") or 0)

    attendance = float(attendance)
    avg_marks = float(avg_marks)

    score = (
        (100 - attendance) * 0.3
        + (100 - avg_marks) * 0.35
        + min(delays * 6, 30) * 0.2
        + max(0.0, -trend) * 1.5 * 0.1
        + min(failures * 12, 36) * 0.05
    )
    return round(min(100.0, max(0.0, score)), 1)


def _resolve_risk_score(metrics):
    ml_score = predict_risk_score_percent(metrics)
    if ml_score is not None:
        return ml_score, "random_forest_ml"
    fallback = _heuristic_risk_score(metrics)
    return fallback, "heuristic_fallback"


def _factors_payload(metrics):
    attendance = metrics.get("attendance_percent")
    if attendance is None:
        attendance = _attendance_percent(
            metrics.get("total_classes"),
            metrics.get("attended_classes"),
        )
    avg_marks = metrics.get("avg_marks")
    if avg_marks is not None:
        avg_marks = round(float(avg_marks), 2)
    return {
        "attendance": f"{attendance:g}%",
        "avg_marks": avg_marks,
        "assignment_delays": metrics.get("assignment_delay_count"),
        "marks_trend": metrics.get("marks_trend"),
        "past_failures": metrics.get("past_failures"),
    }


def _fetch_student_metrics_row(student_id):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            """
            SELECT
                u.id AS student_id,
                u.name,
                u.roll_no,
                u.college_id,
                u.mentor_id,
                u.subjects,
                m.total_classes,
                m.attended_classes,
                m.avg_marks,
                m.previous_term_avg_marks,
                m.assignment_delay_count,
                m.marks_trend,
                m.past_failures,
                m.updated_at AS metrics_updated_at
            FROM users u
            LEFT JOIN student_academic_metrics m ON m.student_id = u.id
            WHERE u.id = ? AND u.role = 'student'
            """,
            (student_id,),
        )
        row = cursor.fetchone()
        if not row:
            return None
        record = dict(row)
        stored_avg = record.get("avg_marks")
        record = apply_live_marks_to_metrics_record(cursor, record)
        live_avg = record.get("avg_marks")
        stored_numeric = None if stored_avg is None else float(stored_avg)
        live_numeric = None if live_avg is None else float(live_avg)
        if (
            live_numeric is not None
            and stored_numeric is not None
            and live_numeric != stored_numeric
        ):
            cursor.execute(
                """
                UPDATE student_academic_metrics
                SET avg_marks = ?, marks_trend = ?, updated_at = CURRENT_TIMESTAMP
                WHERE student_id = ?
                """,
                (
                    live_avg,
                    record.get("marks_trend"),
                    student_id,
                ),
            )
            conn.commit()
        record["attendance_percent"] = _attendance_percent(
            record.get("total_classes"),
            record.get("attended_classes"),
        )
        return record
    finally:
        conn.close()


def build_risk_payload_for_student(student_id):
    row = _fetch_student_metrics_row(student_id)
    if not _metrics_ready_for_prediction(row):
        return None

    score, scoring_method = _resolve_risk_score(row)
    if score is None:
        return None

    model_risk_score = _format_risk_score(score)
    risk_score = _format_risk_score(apply_policy_risk_floor(score, row))
    risk_level = risk_level_from_score(risk_score)
    factors = _factors_payload(row)
    payload = {
        "student_id": row["student_id"],
        "name": row["name"],
        "roll_no": row.get("roll_no"),
        "risk_score": risk_score,
        "model_risk_score": model_risk_score,
        "risk_level": risk_level,
        "factors": factors,
        "ai_actions": get_intervention_actions(risk_level),
        "data_source": "faculty_academic_metrics",
        "scoring_method": scoring_method,
        "ml_model_loaded": model_is_ready(),
        "metrics_updated_at": row.get("metrics_updated_at"),
    }
    if scoring_method == "random_forest_ml":
        probability = predict_high_risk_probability(row)
        if probability is not None:
            payload["high_risk_probability"] = round(float(probability), 4)
    return payload


def list_college_risk(college_id, *, mentor_id=None):
    conn = get_connection()
    cursor = conn.cursor()
    query = """
        SELECT u.id AS student_id
        FROM users u
        WHERE u.role = 'student' AND u.college_id = ?
    """
    params = [college_id]
    if mentor_id is not None:
        query += " AND u.mentor_id = ?"
        params.append(mentor_id)
    cursor.execute(query, params)
    ids = [row["student_id"] for row in cursor.fetchall()]
    conn.close()

    results = []
    for student_id in ids:
        payload = build_risk_payload_for_student(student_id)
        if payload:
            results.append(payload)
    return results


def risk_dashboard_counts(college_id, *, mentor_id=None):
    rows = list_college_risk(college_id, mentor_id=mentor_id)
    summary = {"high": 0, "medium": 0, "low": 0}
    for row in rows:
        level = (row.get("risk_level") or "").lower()
        if level == "high":
            summary["high"] += 1
        elif level == "medium":
            summary["medium"] += 1
        else:
            summary["low"] += 1
    return summary


def list_mentor_metrics_with_risk(faculty_id, college_id):
    mentees = list_metrics_for_mentor(faculty_id, college_id)
    enriched = []
    for mentee in mentees:
        if not mentee.get("has_metrics"):
            enriched.append(
                {
                    **mentee,
                    "risk_score": None,
                    "risk_level": None,
                }
            )
            continue
        metrics = {
            "total_classes": mentee.get("total_classes"),
            "attended_classes": mentee.get("attended_classes"),
            "attendance_percent": mentee.get("attendance_percent"),
            "avg_marks": mentee.get("avg_marks"),
            "assignment_delay_count": mentee.get("assignment_delay_count"),
            "marks_trend": mentee.get("marks_trend"),
            "past_failures": mentee.get("past_failures"),
        }
        conn = get_connection()
        cursor = conn.cursor()
        try:
            metrics_row = {
                "student_id": mentee.get("student_id"),
                "subjects": mentee.get("subjects"),
                "avg_marks": mentee.get("avg_marks"),
                "previous_term_avg_marks": mentee.get("previous_term_avg_marks"),
                "marks_trend": mentee.get("marks_trend"),
            }
            apply_live_marks_to_metrics_record(cursor, metrics_row)
        finally:
            conn.close()
        metrics = {
            "total_classes": mentee.get("total_classes"),
            "attended_classes": mentee.get("attended_classes"),
            "attendance_percent": mentee.get("attendance_percent"),
            "avg_marks": metrics_row.get("avg_marks"),
            "assignment_delay_count": mentee.get("assignment_delay_count"),
            "marks_trend": metrics_row.get("marks_trend"),
            "past_failures": mentee.get("past_failures"),
        }
        score, _ = _resolve_risk_score(metrics)
        risk_score = _format_risk_score(apply_policy_risk_floor(score, metrics))
        risk_level = risk_level_from_score(risk_score)
        enriched.append(
            {
                **mentee,
                "risk_score": risk_score,
                "risk_level": risk_level,
            }
        )
    return enriched


def get_ml_model_info():
    meta = get_model_metadata()
    if not meta:
        return {
            "loaded": False,
            "message": "Model file missing. Run scripts/train_risk_model.py.",
        }
    return {"loaded": True, **meta}