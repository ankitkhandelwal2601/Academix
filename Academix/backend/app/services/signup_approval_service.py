from app.database import get_connection

_SIGNUP_ROLES = ("student", "faculty")


def list_pending_self_signups(college_id, role=None):
    if college_id is None:
        return []

    if role in _SIGNUP_ROLES:
        roles = (role,)
    else:
        roles = _SIGNUP_ROLES

    role_placeholders = ", ".join("?" for _ in roles)

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        f"""
        SELECT
            u.id,
            u.name,
            u.email,
            u.roll_no,
            u.role,
            u.status,
            u.created_at,
            c.college_code
        FROM users u
        LEFT JOIN colleges c ON u.college_id = c.college_id
        WHERE u.college_id = ?
            AND u.status = 'pending'
            AND u.role IN ({role_placeholders})
            AND u.created_by IS NULL
        ORDER BY u.created_at DESC
        """,
        (college_id, *roles),
    )
    rows = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return rows


def _get_pending_self_signup(user_id, college_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT id, name, email, roll_no, role, status
        FROM users
        WHERE id = ?
            AND college_id = ?
            AND role IN ('student', 'faculty')
            AND status = 'pending'
            AND created_by IS NULL
        """,
        (user_id, college_id),
    )
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def approve_self_signup(user_id, college_id):
    pending = _get_pending_self_signup(user_id, college_id)
    if not pending:
        raise ValueError("signup_request_not_found")

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        UPDATE users
        SET status = 'active'
        WHERE id = ? AND college_id = ?
        """,
        (user_id, college_id),
    )
    conn.commit()
    conn.close()
    return {**pending, "status": "active"}


def reject_self_signup(user_id, college_id):
    pending = _get_pending_self_signup(user_id, college_id)
    if not pending:
        raise ValueError("signup_request_not_found")

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        UPDATE users
        SET status = 'rejected'
        WHERE id = ? AND college_id = ?
        """,
        (user_id, college_id),
    )
    conn.commit()
    conn.close()
    return {**pending, "status": "rejected"}