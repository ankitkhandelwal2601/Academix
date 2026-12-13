from flask import Blueprint, jsonify, request

from app.services.auth_service import (
    PUBLIC_SIGNUP_ROLES,
    get_user_by_email,
    login_user,
    register_faculty,
    register_student,
)

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def _registration_error_response(exc):
    reason = str(exc)
    if reason == "invalid_college_code":
        return jsonify({
            "message": (
                "Invalid college code. For demo, use COLLEGEA "
                "(restart backend if you just set up the project)."
            ),
        }), 400
    if reason == "college_not_active":
        return jsonify({"message": "This college is not accepting signups."}), 403
    if reason == "email_exists":
        return jsonify({"message": "Email already registered."}), 409
    if reason == "roll_no_required":
        return jsonify({"message": "Roll number is required for student signup."}), 400
    return jsonify({"message": "Registration failed."}), 400


@auth_bp.post("/login")
def login():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip()
    password = data.get("password") or ""
    role = (data.get("role") or "").strip().lower()

    if not all([email, password, role]):
        return jsonify({"message": "Email, password, and role are required."}), 400

    try:
        user = login_user(email, password, role)
    except ValueError as exc:
        reason = str(exc)
        if reason == "pending_approval":
            return jsonify({
                "message": (
                    "Your account is pending approval. "
                    "You cannot log in until the college admin approves you."
                ),
            }), 403
        if reason == "account_inactive":
            return jsonify({
                "message": "Your account is not active. Please contact support.",
            }), 403
        return jsonify({
            "message": "Invalid email, password, or role.",
            "validated": False,
        }), 401

    return jsonify({
        "message": "Login validated successfully.",
        "validated": True,
        "user": user,
    }), 200


@auth_bp.post("/register")
def register():
    data = request.get_json() or {}
    name = (data.get("name") or data.get("fullName") or "").strip()
    email = (data.get("email") or "").strip()
    password = data.get("password") or ""
    role = (data.get("role") or "student").strip().lower()
    roll_no = (data.get("roll_no") or data.get("rollNo") or "").strip()
    college_code = (
        data.get("college_code") or data.get("collegeCode") or ""
    ).strip().upper()

    if role not in PUBLIC_SIGNUP_ROLES:
        return jsonify(
            {"message": "Public signup is not allowed for this role."}
        ), 403

    if not all([name, email, password, college_code]):
        return jsonify({"message": "All required fields must be provided."}), 400

    if role == "student" and not roll_no:
        return jsonify({"message": "Roll number is required for student signup."}), 400

    if len(password) < 8:
        return jsonify({"message": "Password must be at least 8 characters."}), 400

    if get_user_by_email(email):
        return jsonify({"message": "Email already registered."}), 409

    try:
        if role == "student":
            user = register_student(name, email, password, roll_no, college_code)
        else:
            user = register_faculty(name, email, password, college_code)
    except ValueError as exc:
        return _registration_error_response(exc)

    return jsonify(
        {
            "message": (
                "Account created. Your registration is pending approval "
                "by the college admin."
            ),
            "status": user["status"],
            "user": user,
        }
    ), 201