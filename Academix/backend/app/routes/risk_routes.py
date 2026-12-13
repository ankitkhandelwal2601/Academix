from flask import Blueprint, jsonify, request

from app.services.risk_prediction_service import (
    build_risk_payload_for_student,
    get_ml_model_info,
    list_college_risk,
    risk_dashboard_counts,
)

risk_bp = Blueprint("risk", __name__, url_prefix="/api/risk")


@risk_bp.get("/student/<int:student_id>")
def get_student_risk(student_id):
    payload = build_risk_payload_for_student(student_id)
    if not payload:
        return jsonify({
            "message": (
                "No academic metrics on file. Faculty must enter attendance, "
                "marks, and assignment data first."
            ),
        }), 404
    return jsonify({"risk": payload}), 200


@risk_bp.get("/all")
def get_all_risk():
    college_id = request.args.get("college_id", type=int)
    mentor_id = request.args.get("mentor_id", type=int)
    if not college_id:
        return jsonify({"message": "college_id is required."}), 400

    students = list_college_risk(college_id, mentor_id=mentor_id)
    return jsonify({"students": students}), 200


@risk_bp.get("/dashboard")
def get_risk_dashboard():
    college_id = request.args.get("college_id", type=int)
    mentor_id = request.args.get("mentor_id", type=int)
    if not college_id:
        return jsonify({"message": "college_id is required."}), 400

    summary = risk_dashboard_counts(college_id, mentor_id=mentor_id)
    return jsonify(summary), 200


@risk_bp.post("/predict/<int:student_id>")
def predict_student_risk(student_id):
    payload = build_risk_payload_for_student(student_id)
    if not payload:
        return jsonify({
            "message": "Enter academic metrics before running prediction.",
        }), 404
    return jsonify({"risk": payload, "predicted": True}), 200


@risk_bp.get("/model")
def get_risk_model():
    return jsonify({"model": get_ml_model_info()}), 200