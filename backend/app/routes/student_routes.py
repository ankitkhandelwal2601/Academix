"""
Student self-service routes (Academix).

Read-only profile for the logged-in student. Uses the same college-scoped
student query as college-admin member lookups.
"""

from flask import Blueprint, jsonify, request

from app.services.student_service import get_student_member

student_bp = Blueprint("student", __name__, url_prefix="/api/student")


def _profile_payload(student):
    """
    Map a student row to the profile fields shown on the student profile tab.

    :param dict student: Row from get_student_member.
    :return: JSON-safe profile dictionary.
    :rtype: dict
    """
    return {
        "student_id": student.get("id"),
        "name": student.get("name"),
        "email": student.get("email"),
        "roll_no": student.get("roll_no"),
        "status": student.get("status"),
        "college_code": student.get("college_code"),
        "programme": student.get("programme"),
        "department": student.get("department"),
        "current_semester": student.get("current_semester"),
        "section_batch": student.get("section_batch"),
        "mentor_name": student.get("mentor_name"),
    }


@student_bp.get("/<int:student_id>/profile")
def get_student_profile(student_id):
    """
    Return the academic profile for one student in the given college.

    :param int student_id: Student user id.
    :query int college_id: College scope (required).
    :return: JSON with ``profile`` or an error message.
    :rtype: tuple
    """
    college_id = request.args.get("college_id", type=int)
    if not college_id:
        return jsonify({"message": "college_id is required."}), 400

    student = get_student_member(student_id, college_id)
    if not student:
        return jsonify({"message": "Student profile not found."}), 404

    return jsonify({"profile": _profile_payload(student)}), 200
