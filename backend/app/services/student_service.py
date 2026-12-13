import secrets
import sqlite3

from werkzeug.security import generate_password_hash

from app.database import USER_STATUSES, get_connection

_ALLOWED_STUDENT_STATUSES = frozenset(USER_STATUSES)
from app.services.auth_service import get_user_by_email
from app.services.faculty_profile import decode_string_list, encode_string_list

_STUDENT_SELECT = """
    SELECT
        s.id,
        s.name,
        s.email,
        s.roll_no,
        s.status,
        s.created_at,
        s.department,
        s.date_of_joining,
        s.phone,
        s.programme,
        s.current_semester,
        s.section_batch,
        s.subjects,
        s.mentor_id,
        s.college_id,
        c.college_code,
        m.name AS mentor_name
    FROM users s
    LEFT JOIN colleges c ON s.college_id = c.college_id
    LEFT JOIN users m ON s.mentor_id = m.id AND m.role = 'faculty'
"""


def _normalize_student(row):
    if row is None:
        return None
    record = dict(row)
    record["subjects"] = decode_string_list(record.get("subjects"))
    return record


def _normalize_student_status(status, *, default="active"):
    clean = (status or "").strip().lower()
    if not clean:
        return default
    if clean not in _ALLOWED_STUDENT_STATUSES:
        raise ValueError("invalid_status")
    return clean


def _resolve_mentor_id(college_id, mentor_id):
    if mentor_id in (None, ""):
        return None
    try:
        mentor_id = int(mentor_id)
    except (TypeError, ValueError):
        raise ValueError("invalid_mentor") from None

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT id FROM users
        WHERE id = ? AND role = 'faculty' AND college_id = ?
        """,
        (mentor_id, college_id),
    )
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise ValueError("invalid_mentor")
    return mentor_id


def list_students_by_college(college_id, mentor_id=None):
    if college_id is None:
        return []

    if mentor_id not in (None, ""):
        _resolve_mentor_id(college_id, mentor_id)

    conn = get_connection()
    cursor = conn.cursor()
    if mentor_id not in (None, ""):
        cursor.execute(
            f"""
            {_STUDENT_SELECT}
            WHERE s.role = 'student'
                AND s.college_id = ?
                AND s.mentor_id = ?
            ORDER BY s.name COLLATE NOCASE
            """,
            (college_id, int(mentor_id)),
        )
    else:
        cursor.execute(
            f"""
            {_STUDENT_SELECT}
            WHERE s.role = 'student' AND s.college_id = ?
            ORDER BY s.name COLLATE NOCASE
            """,
            (college_id,),
        )
    rows = [_normalize_student(row) for row in cursor.fetchall()]
    conn.close()
    return rows


def get_student_member(student_id, college_id):
    if student_id is None or college_id is None:
        return None

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        f"""
        {_STUDENT_SELECT}
        WHERE s.id = ? AND s.role = 'student' AND s.college_id = ?
        """,
        (student_id, college_id),
    )
    row = cursor.fetchone()
    conn.close()
    return _normalize_student(row)


def create_student_member(
    college_id,
    name,
    email,
    roll_no,
    created_by=None,
    phone=None,
    department=None,
    date_of_joining=None,
    programme=None,
    current_semester=None,
    section_batch=None,
    subjects=None,
    mentor_id=None,
    password=None,
    status=None,
):
    clean_name = (name or "").strip()
    clean_email = (email or "").lower().strip()
    clean_roll_no = (roll_no or "").strip()

    if not clean_name or not clean_email or not clean_roll_no:
        raise ValueError("name_email_roll_required")

    if get_user_by_email(clean_email):
        raise ValueError("email_exists")

    clean_phone = (phone or "").strip() or None
    clean_department = (department or "").strip() or None
    clean_date_of_joining = (date_of_joining or "").strip() or None
    clean_programme = (programme or "").strip() or None
    clean_current_semester = (current_semester or "").strip() or None
    clean_section_batch = (section_batch or "").strip() or None
    subjects_json = encode_string_list(subjects)
    resolved_mentor_id = _resolve_mentor_id(college_id, mentor_id)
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
                roll_no,
                password_hash,
                role,
                college_id,
                status,
                created_by,
                phone,
                department,
                date_of_joining,
                programme,
                current_semester,
                section_batch,
                subjects,
                mentor_id
            )
            VALUES (?, ?, ?, ?, 'student', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                clean_name,
                clean_email,
                clean_roll_no,
                password_hash,
                college_id,
                resolved_status,
                created_by,
                clean_phone,
                clean_department,
                clean_date_of_joining,
                clean_programme,
                clean_current_semester,
                clean_section_batch,
                subjects_json,
                resolved_mentor_id,
            ),
        )
        conn.commit()
        student_id = cursor.lastrowid
    except sqlite3.IntegrityError as exc:
        conn.rollback()
        if "UNIQUE constraint failed: users.email" in str(exc):
            raise ValueError("email_exists") from exc
        raise
    finally:
        conn.close()

    student = get_student_member(student_id, college_id)
    student["temporary_password"] = temp_password
    return student


def update_student_member(
    student_id,
    college_id,
    name,
    email,
    roll_no,
    phone=None,
    department=None,
    date_of_joining=None,
    programme=None,
    current_semester=None,
    section_batch=None,
    subjects=None,
    mentor_id=None,
    status=None,
):
    if not get_student_member(student_id, college_id):
        raise ValueError("student_not_found")

    clean_name = (name or "").strip()
    clean_email = (email or "").lower().strip()
    clean_roll_no = (roll_no or "").strip()

    if not clean_name or not clean_email or not clean_roll_no:
        raise ValueError("name_email_roll_required")

    existing_user = get_user_by_email(clean_email)
    if existing_user and existing_user["id"] != student_id:
        raise ValueError("email_exists")

    clean_phone = (phone or "").strip() or None
    clean_department = (department or "").strip() or None
    clean_date_of_joining = (date_of_joining or "").strip() or None
    clean_programme = (programme or "").strip() or None
    clean_current_semester = (current_semester or "").strip() or None
    clean_section_batch = (section_batch or "").strip() or None
    subjects_json = encode_string_list(subjects)
    resolved_mentor_id = _resolve_mentor_id(college_id, mentor_id)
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
                roll_no = ?,
                phone = ?,
                department = ?,
                date_of_joining = ?,
                programme = ?,
                current_semester = ?,
                section_batch = ?,
                subjects = ?,
                mentor_id = ?,
                status = ?
            WHERE id = ? AND role = 'student' AND college_id = ?
            """,
            (
                clean_name,
                clean_email,
                clean_roll_no,
                clean_phone,
                clean_department,
                clean_date_of_joining,
                clean_programme,
                clean_current_semester,
                clean_section_batch,
                subjects_json,
                resolved_mentor_id,
                resolved_status,
                student_id,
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

    return get_student_member(student_id, college_id)


def delete_student_member(student_id, college_id):
    if not get_student_member(student_id, college_id):
        raise ValueError("student_not_found")

    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            "UPDATE users SET created_by = NULL WHERE created_by = ?",
            (student_id,),
        )
        cursor.execute(
            """
            DELETE FROM users
            WHERE id = ? AND role = 'student' AND college_id = ?
            """,
            (student_id, college_id),
        )
        if cursor.rowcount == 0:
            conn.rollback()
            raise ValueError("student_not_found")
        conn.commit()
    finally:
        conn.close()