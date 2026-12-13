import sqlite3

from werkzeug.security import check_password_hash, generate_password_hash

from app.database import get_connection

PUBLIC_SIGNUP_ROLES = frozenset({"student", "faculty"})


def ensure_college_scope(college_id, college_code=None):
    if college_id is None:
        raise ValueError("college_id_required")

    try:
        college_id = int(college_id)
    except (TypeError, ValueError) as exc:
        raise ValueError("invalid_college_id") from exc

    college = get_college_by_id(college_id)
    if not college:
        raise ValueError("college_not_found")

    if college_code:
        normalized = college_code.strip().upper()
        if college["college_code"].upper() != normalized:
            raise ValueError("college_code_mismatch")

    return college


def get_college_by_id(college_id):
    if college_id is None:
        return None
    try:
        college_id = int(college_id)
    except (TypeError, ValueError):
        return None

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT college_id, college_name, college_code, status
        FROM colleges
        WHERE college_id = ?
        """,
        (college_id,),
    )
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def get_college_by_code(college_code):
    normalized = college_code.strip().upper()
    if not normalized:
        return None

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT college_id, college_name, college_code, status
        FROM colleges
        WHERE UPPER(college_code) = ?
        """,
        (normalized,),
    )
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def get_user_by_email(email):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email = ?", (email.lower().strip(),))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def get_user_by_id(user_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def _resolve_college(college_code):
    college = get_college_by_code(college_code)
    if not college:
        raise ValueError("invalid_college_code")
    if college["status"] != "active":
        raise ValueError("college_not_active")
    return college


def _insert_pending_user(name, email, password, role, college_id, roll_no=None):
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
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, 'pending')
            """,
            (
                name.strip(),
                email.lower().strip(),
                roll_no.strip() if roll_no else None,
                generate_password_hash(password),
                role,
                college_id,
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

    return serialize_user(get_user_by_id(user_id))


def register_student(name, email, password, roll_no, college_code):
    if not roll_no or not roll_no.strip():
        raise ValueError("roll_no_required")

    college = _resolve_college(college_code)
    return _insert_pending_user(
        name,
        email,
        password,
        "student",
        college["college_id"],
        roll_no,
    )


def register_faculty(name, email, password, college_code):
    college = _resolve_college(college_code)
    return _insert_pending_user(
        name,
        email,
        password,
        "faculty",
        college["college_id"],
        roll_no=None,
    )


def login_user(email, password, role):
    user = get_user_by_email(email)
    if not user:
        raise ValueError("invalid_credentials")

    if user["role"] != role:
        raise ValueError("invalid_credentials")

    if not check_password_hash(user["password_hash"], password):
        raise ValueError("invalid_credentials")

    if user["status"] == "pending":
        raise ValueError("pending_approval")

    if user["status"] != "active":
        raise ValueError("account_inactive")

    return serialize_user(user)


def serialize_user(user):
    if not user:
        return None

    serialized = {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "roll_no": user.get("roll_no"),
        "role": user["role"],
        "college_id": user.get("college_id"),
        "status": user["status"],
    }
    if user.get("employee_id") is not None:
        serialized["employee_id"] = user.get("employee_id")
    if user.get("department") is not None:
        serialized["department"] = user.get("department")
    if user.get("date_of_joining") is not None:
        serialized["date_of_joining"] = user.get("date_of_joining")
    return serialized