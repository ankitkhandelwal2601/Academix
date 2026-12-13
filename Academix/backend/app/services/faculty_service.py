import secrets
import sqlite3

from werkzeug.security import generate_password_hash

from app.database import get_connection
from app.services.student_service import _normalize_student_status
from app.services.auth_service import get_user_by_email
from app.services.faculty_profile import (
    encode_string_list,
    normalize_faculty_record,
)

_FACULTY_SELECT = """
    SELECT
        u.id,
        u.name,
        u.email,
        u.college_id,
        c.college_code,
        u.status,
        u.created_at,
        u.employee_id,
        u.department,
        u.date_of_joining,
        u.phone,
        u.designation,
        u.subjects,
        u.classrooms,
        u.is_class_mentor,
        u.mentored_section
    FROM users u
    LEFT JOIN colleges c ON u.college_id = c.college_id
"""


def list_faculty_by_college(college_id):
    if college_id is None:
        return []

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        f"""
        {_FACULTY_SELECT}
        WHERE u.role = 'faculty' AND u.college_id = ?
        ORDER BY u.name COLLATE NOCASE
        """,
        (college_id,),
    )
    rows = [normalize_faculty_record(row) for row in cursor.fetchall()]
    conn.close()
    return rows


def create_faculty_member(
    college_id,
    name,
    email,
    created_by=None,
    employee_id=None,
    department=None,
    date_of_joining=None,
    phone=None,
    designation=None,
    subjects=None,
    classrooms=None,
    password=None,
    status=None,
    is_class_mentor=None,
    mentored_section=None,
):
    clean_name = (name or "").strip()
    clean_email = (email or "").lower().strip()

    if not clean_name or not clean_email:
        raise ValueError("name_email_required")

    if get_user_by_email(clean_email):
        raise ValueError("email_exists")

    clean_employee_id = (employee_id or "").strip() or None
    clean_department = (department or "").strip() or None
    clean_date_of_joining = (date_of_joining or "").strip() or None
    clean_phone = (phone or "").strip() or None
    clean_designation = (designation or "").strip() or None
    subjects_json = encode_string_list(subjects)
    classrooms_json = encode_string_list(classrooms)
    mentor_flag = 1 if is_class_mentor else 0
    clean_mentored_section = (mentored_section or "").strip() or None
    if not mentor_flag:
        clean_mentored_section = None

    resolved_status = _normalize_student_status(status)
    temp_password = (password or "").strip() or secrets.token_urlsafe(10)
    password_hash = generate_password_hash(temp_password)

    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            """
            INSERT INTO users (
                name,
                email,
                password_hash,
                role,
                college_id,
                status,
                created_by,
                employee_id,
                department,
                date_of_joining,
                phone,
                designation,
                subjects,
                classrooms,
                is_class_mentor,
                mentored_section
            )
            VALUES (?, ?, ?, 'faculty', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                clean_name,
                clean_email,
                password_hash,
                college_id,
                resolved_status,
                created_by,
                clean_employee_id,
                clean_department,
                clean_date_of_joining,
                clean_phone,
                clean_designation,
                subjects_json,
                classrooms_json,
                mentor_flag,
                clean_mentored_section,
            ),
        )
        conn.commit()
        user_id = cursor.lastrowid
    except sqlite3.IntegrityError as exc:
        conn.rollback()
        if "UNIQUE constraint failed: users.email" in str(exc):
            raise ValueError("email_exists") from exc
        raise
    finally:
        conn.close()

    faculty = get_faculty_member(user_id, college_id)
    faculty["temporary_password"] = temp_password
    return faculty


def get_faculty_member(faculty_id, college_id):
    if faculty_id is None or college_id is None:
        return None

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        f"""
        {_FACULTY_SELECT}
        WHERE u.id = ? AND u.role = 'faculty' AND u.college_id = ?
        """,
        (faculty_id, college_id),
    )
    row = cursor.fetchone()
    conn.close()
    return normalize_faculty_record(row)


def update_faculty_member(
    faculty_id,
    college_id,
    name,
    email,
    employee_id=None,
    department=None,
    date_of_joining=None,
    phone=None,
    designation=None,
    subjects=None,
    classrooms=None,
    status=None,
    is_class_mentor=None,
    mentored_section=None,
):
    if not get_faculty_member(faculty_id, college_id):
        raise ValueError("faculty_not_found")

    clean_name = (name or "").strip()
    clean_email = (email or "").lower().strip()

    if not clean_name or not clean_email:
        raise ValueError("name_email_required")

    existing_user = get_user_by_email(clean_email)
    if existing_user and existing_user["id"] != faculty_id:
        raise ValueError("email_exists")

    clean_employee_id = (employee_id or "").strip() or None
    clean_department = (department or "").strip() or None
    clean_date_of_joining = (date_of_joining or "").strip() or None
    clean_phone = (phone or "").strip() or None
    clean_designation = (designation or "").strip() or None
    subjects_json = encode_string_list(subjects)
    classrooms_json = encode_string_list(classrooms)
    mentor_flag = 1 if is_class_mentor else 0
    clean_mentored_section = (mentored_section or "").strip() or None
    if not mentor_flag:
        clean_mentored_section = None
    resolved_status = _normalize_student_status(status)

    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            """
            UPDATE users
            SET
                name = ?,
                email = ?,
                employee_id = ?,
                department = ?,
                date_of_joining = ?,
                phone = ?,
                designation = ?,
                subjects = ?,
                classrooms = ?,
                status = ?,
                is_class_mentor = ?,
                mentored_section = ?
            WHERE id = ? AND role = 'faculty' AND college_id = ?
            """,
            (
                clean_name,
                clean_email,
                clean_employee_id,
                clean_department,
                clean_date_of_joining,
                clean_phone,
                clean_designation,
                subjects_json,
                classrooms_json,
                resolved_status,
                mentor_flag,
                clean_mentored_section,
                faculty_id,
                college_id,
            ),
        )
        conn.commit()
    except sqlite3.IntegrityError as exc:
        conn.rollback()
        if "UNIQUE constraint failed: users.email" in str(exc):
            raise ValueError("email_exists") from exc
        raise
    finally:
        conn.close()

    return get_faculty_member(faculty_id, college_id)


def delete_faculty_member(faculty_id, college_id):
    if not get_faculty_member(faculty_id, college_id):
        raise ValueError("faculty_not_found")

    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            "UPDATE users SET created_by = NULL WHERE created_by = ?",
            (faculty_id,),
        )
        cursor.execute(
            """
            DELETE FROM users
            WHERE u.id = ? AND u.role = 'faculty' AND u.college_id = ?
            """,
            (faculty_id, college_id),
        )
        if cursor.rowcount == 0:
            conn.rollback()
            raise ValueError("faculty_not_found")
        conn.commit()
    finally:
        conn.close()