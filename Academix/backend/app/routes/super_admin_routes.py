import sqlite3

from flask import Blueprint, jsonify, request

from app.database import get_connection

super_admin_bp = Blueprint(
    "super_admin", __name__, url_prefix="/api/super-admin"
)

ALLOWED_STATUSES = {"active", "suspended"}


def _serialize_college(row):
    return {
        "college_id": row["college_id"],
        "college_name": row["college_name"],
        "college_code": row["college_code"],
        "status": row["status"],
        "created_at": row["created_at"],
        "admin_count": row["admin_count"],
        "faculty_count": row["faculty_count"],
        "student_count": row["student_count"],
        "total_users": row["total_users"],
    }


@super_admin_bp.route("/colleges", methods=["GET"])
def list_colleges():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT
            c.college_id,
            c.college_name,
            c.college_code,
            c.status,
            c.created_at,
            COALESCE(SUM(CASE WHEN u.role = 'college_admin' THEN 1 ELSE 0 END), 0) AS admin_count,
            COALESCE(SUM(CASE WHEN u.role = 'faculty' THEN 1 ELSE 0 END), 0) AS faculty_count,
            COALESCE(SUM(CASE WHEN u.role = 'student' THEN 1 ELSE 0 END), 0) AS student_count,
            COUNT(u.id) AS total_users
        FROM colleges c
        LEFT JOIN users u ON u.college_id = c.college_id
        GROUP BY c.college_id
        ORDER BY c.college_id ASC
        """
    )
    colleges = [_serialize_college(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify({"colleges": colleges}), 200


@super_admin_bp.route("/colleges", methods=["POST"])
def create_college():
    payload = request.get_json(silent=True) or {}
    college_name = (payload.get("college_name") or "").strip()
    college_code = (payload.get("college_code") or "").strip().upper()
    status = (payload.get("status") or "active").strip().lower()

    if not college_name:
        return jsonify({"error": "College name is required."}), 400
    if not college_code:
        return jsonify({"error": "College code is required."}), 400
    if status not in ALLOWED_STATUSES:
        return jsonify({"error": "Status must be 'active' or 'suspended'."}), 400

    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            """
            INSERT INTO colleges (college_name, college_code, status)
            VALUES (?, ?, ?)
            """,
            (college_name, college_code, status),
        )
        conn.commit()
        new_id = cursor.lastrowid
    except sqlite3.IntegrityError:
        conn.close()
        return (
            jsonify({"error": f"College code '{college_code}' already exists."}),
            409,
        )

    cursor.execute(
        """
        SELECT
            college_id,
            college_name,
            college_code,
            status,
            created_at,
            0 AS admin_count,
            0 AS faculty_count,
            0 AS student_count,
            0 AS total_users
        FROM colleges
        WHERE college_id = ?
        """,
        (new_id,),
    )
    row = cursor.fetchone()
    conn.close()
    return jsonify({"college": _serialize_college(row)}), 201


@super_admin_bp.route("/colleges/<int:college_id>/status", methods=["PATCH"])
def update_college_status(college_id):
    payload = request.get_json(silent=True) or {}
    status = (payload.get("status") or "").strip().lower()

    if status not in ALLOWED_STATUSES:
        return jsonify({"error": "Status must be 'active' or 'suspended'."}), 400

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT college_id FROM colleges WHERE college_id = ?",
        (college_id,),
    )
    if cursor.fetchone() is None:
        conn.close()
        return jsonify({"error": "College not found."}), 404

    cursor.execute(
        "UPDATE colleges SET status = ? WHERE college_id = ?",
        (status, college_id),
    )
    conn.commit()
    conn.close()
    return jsonify({"college_id": college_id, "status": status}), 200
