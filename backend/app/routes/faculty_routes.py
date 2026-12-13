from flask import Blueprint, jsonify, request

from app.services.academic_metrics_service import (
    get_metrics,
    list_metrics_for_mentor,
    upsert_metrics,
)
from app.services.student_marks_service import (
    get_student_subject_marks,
    list_subject_marks_for_mentor,
    save_student_subject_marks,
)

faculty_bp = Blueprint("faculty", __name__, url_prefix="/api/faculty")


def _parse_required_int(value, field_name):
    if value is None or value == "":
        raise ValueError(f"missing_{field_name}")
    try:
        return int(value)
    except (TypeError, ValueError):
        raise ValueError(f"invalid_{field_name}")


def _error_response(exc):
    reason = str(exc)
    messages = {
        "student_not_found": ("Student not found.", 404),
        "college_mismatch": ("Student does not belong to this college.", 403),
        "not_your_mentee": (
            "You can only record data for students assigned to you as mentor.",
            403,
        ),
        "invalid_attendance": ("Attendance values are invalid.", 400),
        "attended_exceeds_total": (
            "Attended classes cannot exceed total classes.",
            400,
        ),
        "invalid_avg_marks": ("Average marks must be between 0 and 100.", 400),
        "invalid_previous_term_avg_marks": (
            "Previous term average must be between 0 and 100.",
            400,
        ),
        "invalid_counts": ("Delay and failure counts must be zero or positive.", 400),
        "save_failed": ("Could not save academic data.", 500),
        "missing_faculty_id": ("faculty_id is required.", 400),
        "missing_college_id": ("college_id is required.", 400),
        "invalid_faculty_id": ("faculty_id must be a number.", 400),
        "invalid_college_id": ("college_id must be a number.", 400),
        "invalid_internal1": ("Internal 1 must be between 0 and 20.", 400),
        "invalid_internal2": ("Internal 2 must be between 0 and 20.", 400),
        "invalid_quiz": ("Quiz must be between 0 and 10.", 400),
        "invalid_sem_exam": ("Semester exam must be between 0 and 50.", 400),
        "invalid_subject": ("Subject is not on this student's enrollment.", 400),
        "missing_subjects": ("Provide marks for at least one subject.", 400),
        "incomplete_subject_marks": (
            "Each subject needs internal 1, internal 2, quiz, and sem exam.",
            400,
        ),
    }
    message, status = messages.get(reason, ("Invalid request.", 400))
    return jsonify({"message": message}), status


@faculty_bp.get("/academic-metrics")
def list_academic_metrics():
    try:
        faculty_id = _parse_required_int(
            request.args.get("faculty_id"),
            "faculty_id",
        )
        college_id = _parse_required_int(
            request.args.get("college_id"),
            "college_id",
        )
    except ValueError as exc:
        return _error_response(exc)

    mentees = list_metrics_for_mentor(faculty_id, college_id)
    return jsonify({"students": mentees}), 200


@faculty_bp.get("/students/<int:student_id>/academic-metrics")
def get_student_academic_metrics(student_id):
    try:
        faculty_id = _parse_required_int(
            request.args.get("faculty_id"),
            "faculty_id",
        )
        college_id = _parse_required_int(
            request.args.get("college_id"),
            "college_id",
        )
    except ValueError as exc:
        return _error_response(exc)

    try:
        metrics = get_metrics(
            student_id,
            faculty_id=faculty_id,
            college_id=college_id,
        )
    except ValueError as exc:
        return _error_response(exc)

    return jsonify({"metrics": metrics}), 200


@faculty_bp.put("/students/<int:student_id>/academic-metrics")
def save_student_academic_metrics(student_id):
    data = request.get_json() or {}
    try:
        faculty_id = _parse_required_int(data.get("faculty_id"), "faculty_id")
        college_id = _parse_required_int(data.get("college_id"), "college_id")
    except ValueError as exc:
        return _error_response(exc)

    try:
        metrics = upsert_metrics(
            student_id,
            faculty_id=faculty_id,
            college_id=college_id,
            total_classes=data.get("total_classes"),
            attended_classes=data.get("attended_classes"),
            avg_marks=data.get("avg_marks"),
            previous_term_avg_marks=data.get("previous_term_avg_marks"),
            assignment_delay_count=data.get("assignment_delay_count"),
            marks_trend=data.get("marks_trend"),
            past_failures=data.get("past_failures"),
        )
    except ValueError as exc:
        return _error_response(exc)

    return jsonify({"message": "Academic data saved.", "metrics": metrics}), 200


@faculty_bp.get("/subject-marks")
def list_subject_marks():
    try:
        faculty_id = _parse_required_int(
            request.args.get("faculty_id"),
            "faculty_id",
        )
        college_id = _parse_required_int(
            request.args.get("college_id"),
            "college_id",
        )
    except ValueError as exc:
        return _error_response(exc)

    students = list_subject_marks_for_mentor(faculty_id, college_id)
    return jsonify({"students": students}), 200


@faculty_bp.get("/students/<int:student_id>/subject-marks")
def get_subject_marks(student_id):
    try:
        faculty_id = _parse_required_int(
            request.args.get("faculty_id"),
            "faculty_id",
        )
        college_id = _parse_required_int(
            request.args.get("college_id"),
            "college_id",
        )
    except ValueError as exc:
        return _error_response(exc)

    try:
        payload = get_student_subject_marks(
            student_id,
            faculty_id=faculty_id,
            college_id=college_id,
        )
    except ValueError as exc:
        return _error_response(exc)

    return jsonify(payload), 200


@faculty_bp.put("/students/<int:student_id>/subject-marks")
def save_subject_marks(student_id):
    data = request.get_json() or {}
    try:
        faculty_id = _parse_required_int(data.get("faculty_id"), "faculty_id")
        college_id = _parse_required_int(data.get("college_id"), "college_id")
    except ValueError as exc:
        return _error_response(exc)

    try:
        payload = save_student_subject_marks(
            student_id,
            faculty_id=faculty_id,
            college_id=college_id,
            subject_entries=data.get("subjects") or [],
        )
    except ValueError as exc:
        return _error_response(exc)

    return (
        jsonify(
            {
                "message": "Marks saved. Average marks updated for risk prediction.",
                "aggregate_avg_marks": payload.get("aggregate_avg_marks"),
                "subjects": payload.get("subjects"),
            }
        ),
        200,
    )