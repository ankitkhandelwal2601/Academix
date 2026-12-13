"""
Module 2 learning recommendation API.

GET  /api/learning/student/<id>          weak areas + recommendation lines
GET  /api/learning/weak-topics/<id>      ranked weak topics
GET  /api/learning/recommendations/<id>  full plan (resources, path, study plan, progress)
POST /api/learning/analyze/<id>          re-run analysis (faculty mentor / college admin)
GET  /api/learning/dashboard             per-student summary for a college or mentor
"""

from flask import Blueprint, jsonify, request

from app.services.ai_recommendation_service import (
    build_full_recommendations,
    build_learning_summary,
    build_weak_topics,
    learning_dashboard,
    run_analysis,
)

learning_bp = Blueprint("learning", __name__, url_prefix="/api/learning")

_ANALYSIS_ERRORS = {
    "not_authorized": ("Only faculty or college admins of this college can run analysis.", 403),
    "student_not_found": ("Student not found.", 404),
    "college_mismatch": ("Student does not belong to this college.", 403),
    "not_your_mentee": ("Only the student's mentor can run this analysis.", 403),
}


def _student_not_found():
    return jsonify({"message": "Student not found."}), 404


@learning_bp.get("/student/<int:student_id>")
def get_student_learning(student_id):
    payload = build_learning_summary(student_id)
    if payload is None:
        return _student_not_found()
    return jsonify({"learning": payload}), 200


@learning_bp.get("/weak-topics/<int:student_id>")
def get_weak_topics(student_id):
    payload = build_weak_topics(student_id)
    if payload is None:
        return _student_not_found()
    return jsonify(payload), 200


@learning_bp.get("/recommendations/<int:student_id>")
def get_recommendations(student_id):
    payload = build_full_recommendations(student_id)
    if payload is None:
        return _student_not_found()
    return jsonify({"learning": payload}), 200


@learning_bp.post("/analyze/<int:student_id>")
def analyze_student_learning(student_id):
    data = request.get_json(silent=True) or {}
    actor_id = data.get("actor_id")
    college_id = data.get("college_id")
    if not isinstance(actor_id, int) or not isinstance(college_id, int):
        return jsonify({"message": "actor_id and college_id are required."}), 400

    try:
        payload = run_analysis(student_id, actor_id=actor_id, college_id=college_id)
    except ValueError as exc:
        message, status = _ANALYSIS_ERRORS.get(
            str(exc), ("Unable to run analysis.", 400)
        )
        return jsonify({"message": message}), status

    if payload is None:
        return _student_not_found()
    return jsonify({"learning": payload}), 200


@learning_bp.get("/dashboard")
def get_learning_dashboard():
    college_id = request.args.get("college_id", type=int)
    mentor_id = request.args.get("mentor_id", type=int)
    if not college_id:
        return jsonify({"message": "college_id is required."}), 400
    return jsonify(learning_dashboard(college_id, mentor_id=mentor_id)), 200
