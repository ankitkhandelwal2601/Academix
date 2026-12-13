from flask import Blueprint, jsonify, request

from app.services.auth_service import ensure_college_scope, get_college_by_id
from app.services.faculty_service import (
    create_faculty_member,
    delete_faculty_member,
    list_faculty_by_college,
    update_faculty_member,
)
from app.services.signup_approval_service import (
    approve_self_signup,
    list_pending_self_signups,
    reject_self_signup,
)
from app.services.student_service import (
    create_student_member,
    delete_student_member,
    list_students_by_college,
    update_student_member,
)

college_admin_bp = Blueprint(
    "college_admin", __name__, url_prefix="/api/college-admin"
)


@college_admin_bp.get("/college")
def get_college():
    college_id = request.args.get("college_id", type=int)
    if not college_id:
        return jsonify({"message": "college_id is required."}), 400

    college = get_college_by_id(college_id)
    if not college:
        return jsonify({"message": "College not found."}), 404

    return jsonify({"college": college}), 200


@college_admin_bp.get("/faculty")
def get_faculty():
    college_id = request.args.get("college_id", type=int)
    college_code = (request.args.get("college_code") or "").strip()
    if not college_id:
        return jsonify({"message": "college_id is required."}), 400

    try:
        ensure_college_scope(college_id, college_code or None)
    except ValueError as exc:
        reason = str(exc)
        if reason == "college_code_mismatch":
            return jsonify({"message": "College code does not match this college."}), 403
        if reason == "college_not_found":
            return jsonify({"message": "College not found."}), 404
        return jsonify({"message": "Invalid college scope."}), 400

    faculty = list_faculty_by_college(college_id)
    if college_code:
        code_upper = college_code.upper()
        faculty = [
            member
            for member in faculty
            if (member.get("college_code") or "").upper() == code_upper
        ]
    return jsonify({"faculty": faculty}), 200


@college_admin_bp.post("/faculty")
def add_faculty():
    data = request.get_json() or {}
    college_id = data.get("college_id")
    name = (data.get("name") or data.get("fullName") or "").strip()
    email = (data.get("email") or "").strip()
    created_by = data.get("created_by")
    employee_id = (data.get("employee_id") or data.get("employeeId") or "").strip()
    department = (data.get("department") or "").strip()
    date_of_joining = (
        data.get("date_of_joining") or data.get("dateOfJoining") or ""
    ).strip()
    phone = (data.get("phone") or "").strip()
    designation = (data.get("designation") or "").strip()
    subjects = data.get("subjects")
    classrooms = data.get("classrooms")
    is_class_mentor = data.get("is_class_mentor")
    if is_class_mentor is None:
        is_class_mentor = data.get("assign_as_class_mentor")
    if is_class_mentor is None:
        is_class_mentor = data.get("assignAsClassMentor")
    mentored_section = (
        data.get("mentored_section")
        or data.get("mentoredSection")
        or ""
    ).strip()
    password = (
        data.get("temporary_password")
        or data.get("temporaryPassword")
        or ""
    ).strip()
    status = (data.get("status") or "").strip()

    if college_id is None:
        return jsonify({"message": "college_id is required."}), 400

    try:
        college_id = int(college_id)
    except (TypeError, ValueError):
        return jsonify({"message": "college_id must be a number."}), 400

    if created_by is not None:
        try:
            created_by = int(created_by)
        except (TypeError, ValueError):
            created_by = None

    try:
        user = create_faculty_member(
            college_id,
            name,
            email,
            created_by,
            employee_id=employee_id or None,
            department=department or None,
            date_of_joining=date_of_joining or None,
            phone=phone or None,
            designation=designation or None,
            subjects=subjects,
            classrooms=classrooms,
            password=password or None,
            status=status or None,
            is_class_mentor=bool(is_class_mentor),
            mentored_section=mentored_section or None,
        )
    except ValueError as exc:
        reason = str(exc)
        if reason == "email_exists":
            return jsonify({"message": "Email already registered."}), 409
        if reason == "invalid_status":
            return jsonify({"message": "Invalid faculty status."}), 400
        if reason == "name_email_required":
            return jsonify({"message": "Name and email are required."}), 400
        return jsonify({"message": "Could not create faculty."}), 400

    temporary_password = user.pop("temporary_password", None)
    return jsonify(
        {
            "message": "Faculty member created successfully.",
            "user": user,
            "temporary_password": temporary_password,
        }
    ), 201


@college_admin_bp.patch("/faculty/<int:faculty_id>")
def patch_faculty(faculty_id):
    data = request.get_json() or {}
    college_id = data.get("college_id")
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    employee_id = (data.get("employee_id") or data.get("employeeId") or "").strip()
    department = (data.get("department") or "").strip()
    date_of_joining = (
        data.get("date_of_joining") or data.get("dateOfJoining") or ""
    ).strip()
    phone = (data.get("phone") or "").strip()
    designation = (data.get("designation") or "").strip()
    subjects = data.get("subjects")
    classrooms = data.get("classrooms")
    status = (data.get("status") or "").strip()
    is_class_mentor = data.get("is_class_mentor")
    if is_class_mentor is None:
        is_class_mentor = data.get("assign_as_class_mentor")
    if is_class_mentor is None:
        is_class_mentor = data.get("assignAsClassMentor")
    mentored_section = (
        data.get("mentored_section")
        or data.get("mentoredSection")
        or ""
    ).strip()

    if college_id is None:
        return jsonify({"message": "college_id is required."}), 400

    try:
        college_id = int(college_id)
    except (TypeError, ValueError):
        return jsonify({"message": "college_id must be a number."}), 400

    try:
        faculty = update_faculty_member(
            faculty_id,
            college_id,
            name,
            email,
            employee_id=employee_id or None,
            department=department or None,
            date_of_joining=date_of_joining or None,
            phone=phone or None,
            designation=designation or None,
            subjects=subjects,
            classrooms=classrooms,
            status=status or None,
            is_class_mentor=bool(is_class_mentor),
            mentored_section=mentored_section or None,
        )
    except ValueError as exc:
        reason = str(exc)
        if reason == "faculty_not_found":
            return jsonify({"message": "Faculty member not found."}), 404
        if reason == "email_exists":
            return jsonify({"message": "Email already registered."}), 409
        if reason == "invalid_status":
            return jsonify({"message": "Invalid faculty status."}), 400
        if reason == "name_email_required":
            return jsonify({"message": "Name and email are required."}), 400
        return jsonify({"message": "Could not update faculty."}), 400

    return jsonify(
        {
            "message": "Faculty member updated successfully.",
            "user": faculty,
        }
    ), 200


@college_admin_bp.delete("/faculty/<int:faculty_id>")
def remove_faculty(faculty_id):
    college_id = request.args.get("college_id", type=int)
    if not college_id:
        return jsonify({"message": "college_id is required."}), 400

    try:
        delete_faculty_member(faculty_id, college_id)
    except ValueError as exc:
        if str(exc) == "faculty_not_found":
            return jsonify({"message": "Faculty member not found."}), 404
        return jsonify({"message": "Could not delete faculty."}), 400

    return jsonify({"message": "Faculty member deleted successfully."}), 200


@college_admin_bp.get("/students")
def get_students():
    college_id = request.args.get("college_id", type=int)
    college_code = (request.args.get("college_code") or "").strip()
    if not college_id:
        return jsonify({"message": "college_id is required."}), 400

    try:
        ensure_college_scope(college_id, college_code or None)
    except ValueError as exc:
        reason = str(exc)
        if reason == "college_code_mismatch":
            return jsonify({"message": "College code does not match this college."}), 403
        if reason == "college_not_found":
            return jsonify({"message": "College not found."}), 404
        return jsonify({"message": "Invalid college scope."}), 400

    mentor_id = request.args.get("mentor_id", type=int)
    try:
        students = list_students_by_college(college_id, mentor_id=mentor_id)
    except ValueError as exc:
        if str(exc) == "invalid_mentor":
            return jsonify({"message": "Invalid mentor for this college."}), 400
        return jsonify({"message": "Could not load students."}), 400

    if college_code:
        code_upper = college_code.upper()
        students = [
            member
            for member in students
            if (member.get("college_code") or "").upper() == code_upper
        ]
    return jsonify({"students": students}), 200


@college_admin_bp.post("/students")
def add_student():
    data = request.get_json() or {}
    college_id = data.get("college_id")
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    roll_no = (data.get("roll_no") or data.get("rollNo") or "").strip()
    created_by = data.get("created_by")
    phone = (data.get("phone") or "").strip()
    department = (data.get("department") or "").strip()
    date_of_joining = (
        data.get("date_of_joining") or data.get("dateOfJoining") or ""
    ).strip()
    password = (
        data.get("temporary_password")
        or data.get("temporaryPassword")
        or ""
    ).strip()
    programme = (data.get("programme") or "").strip()
    current_semester = (
        data.get("current_semester") or data.get("currentSemester") or ""
    ).strip()
    section_batch = (
        data.get("section_batch") or data.get("sectionBatch") or ""
    ).strip()
    subjects = data.get("subjects")
    mentor_id = data.get("mentor_id") or data.get("mentorId")
    status = (data.get("status") or "").strip()

    if college_id is None:
        return jsonify({"message": "college_id is required."}), 400

    try:
        college_id = int(college_id)
    except (TypeError, ValueError):
        return jsonify({"message": "college_id must be a number."}), 400

    if created_by is not None:
        try:
            created_by = int(created_by)
        except (TypeError, ValueError):
            created_by = None

    try:
        user = create_student_member(
            college_id,
            name,
            email,
            roll_no,
            created_by,
            phone=phone or None,
            department=department or None,
            date_of_joining=date_of_joining or None,
            programme=programme or None,
            current_semester=current_semester or None,
            section_batch=section_batch or None,
            subjects=subjects,
            mentor_id=mentor_id,
            password=password or None,
            status=status or None,
        )
    except ValueError as exc:
        reason = str(exc)
        if reason == "email_exists":
            return jsonify({"message": "Email already registered."}), 409
        if reason == "invalid_mentor":
            return jsonify({"message": "Selected mentor is not valid."}), 400
        if reason == "invalid_status":
            return jsonify({"message": "Invalid student status."}), 400
        if reason == "name_email_roll_required":
            return (
                jsonify({"message": "Name, email, and roll number are required."}),
                400,
            )
        return jsonify({"message": "Could not create student."}), 400

    temporary_password = user.pop("temporary_password", None)
    return jsonify(
        {
            "message": "Student created successfully.",
            "user": user,
            "temporary_password": temporary_password,
        }
    ), 201


@college_admin_bp.patch("/students/<int:student_id>")
def patch_student(student_id):
    data = request.get_json() or {}
    college_id = data.get("college_id")
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    roll_no = (data.get("roll_no") or data.get("rollNo") or "").strip()
    phone = (data.get("phone") or "").strip()
    department = (data.get("department") or "").strip()
    date_of_joining = (
        data.get("date_of_joining") or data.get("dateOfJoining") or ""
    ).strip()
    programme = (data.get("programme") or "").strip()
    current_semester = (
        data.get("current_semester") or data.get("currentSemester") or ""
    ).strip()
    section_batch = (
        data.get("section_batch") or data.get("sectionBatch") or ""
    ).strip()
    subjects = data.get("subjects")
    mentor_id = data.get("mentor_id") if "mentor_id" in data else data.get("mentorId")
    status = (data.get("status") or "").strip()

    if college_id is None:
        return jsonify({"message": "college_id is required."}), 400

    try:
        college_id = int(college_id)
    except (TypeError, ValueError):
        return jsonify({"message": "college_id must be a number."}), 400

    try:
        student = update_student_member(
            student_id,
            college_id,
            name,
            email,
            roll_no,
            phone=phone or None,
            department=department or None,
            date_of_joining=date_of_joining or None,
            programme=programme or None,
            current_semester=current_semester or None,
            section_batch=section_batch or None,
            subjects=subjects,
            mentor_id=mentor_id,
            status=status or None,
        )
    except ValueError as exc:
        reason = str(exc)
        if reason == "student_not_found":
            return jsonify({"message": "Student not found."}), 404
        if reason == "email_exists":
            return jsonify({"message": "Email already registered."}), 409
        if reason == "invalid_mentor":
            return jsonify({"message": "Selected mentor is not valid."}), 400
        if reason == "invalid_status":
            return jsonify({"message": "Invalid student status."}), 400
        if reason == "name_email_roll_required":
            return (
                jsonify({"message": "Name, email, and roll number are required."}),
                400,
            )
        return jsonify({"message": "Could not update student."}), 400

    return jsonify(
        {
            "message": "Student updated successfully.",
            "user": student,
        }
    ), 200


@college_admin_bp.delete("/students/<int:student_id>")
def remove_student(student_id):
    college_id = request.args.get("college_id", type=int)
    if not college_id:
        return jsonify({"message": "college_id is required."}), 400

    try:
        delete_student_member(student_id, college_id)
    except ValueError as exc:
        if str(exc) == "student_not_found":
            return jsonify({"message": "Student not found."}), 404
        return jsonify({"message": "Could not delete student."}), 400

    return jsonify({"message": "Student deleted successfully."}), 200


@college_admin_bp.get("/pending-signups")
def get_pending_signups():
    college_id = request.args.get("college_id", type=int)
    if not college_id:
        return jsonify({"message": "college_id is required."}), 400

    role = (request.args.get("role") or "").strip().lower()
    if role and role not in ("student", "faculty"):
        return jsonify({"message": "Invalid role filter."}), 400

    pending = list_pending_self_signups(college_id, role=role or None)
    return jsonify({"pending_signups": pending}), 200


@college_admin_bp.post("/pending-signups/<int:user_id>/approve")
def approve_pending_signup(user_id):
    data = request.get_json() or {}
    college_id = data.get("college_id", request.args.get("college_id", type=int))
    if college_id is None:
        return jsonify({"message": "college_id is required."}), 400

    try:
        college_id = int(college_id)
    except (TypeError, ValueError):
        return jsonify({"message": "college_id must be a number."}), 400

    try:
        user = approve_self_signup(user_id, college_id)
    except ValueError as exc:
        if str(exc) == "signup_request_not_found":
            return jsonify({"message": "Pending signup request not found."}), 404
        return jsonify({"message": "Could not approve signup."}), 400

    return jsonify(
        {
            "message": "Account approved. The user can now log in.",
            "user": user,
        }
    ), 200


@college_admin_bp.post("/pending-signups/<int:user_id>/reject")
def reject_pending_signup(user_id):
    data = request.get_json() or {}
    college_id = data.get("college_id", request.args.get("college_id", type=int))
    if college_id is None:
        return jsonify({"message": "college_id is required."}), 400

    try:
        college_id = int(college_id)
    except (TypeError, ValueError):
        return jsonify({"message": "college_id must be a number."}), 400

    try:
        user = reject_self_signup(user_id, college_id)
    except ValueError as exc:
        if str(exc) == "signup_request_not_found":
            return jsonify({"message": "Pending signup request not found."}), 404
        return jsonify({"message": "Could not reject signup."}), 400

    return jsonify(
        {
            "message": "Signup rejected.",
            "user": user,
        }
    ), 200