import sqlite3

from app.database import get_connection
from app.services.academic_metrics_service import persist_subject_marks_aggregate_to_metrics
from app.services.faculty_profile import decode_string_list

MARK_LIMITS = {
    "internal1": 20,
    "internal2": 20,
    "quiz": 10,
    "sem_exam": 50,
}


def _get_student_for_faculty(cursor, student_id, faculty_id, college_id):
    cursor.execute(
        """
        SELECT id, name, email, roll_no, college_id, mentor_id, role, status, subjects
        FROM users
        WHERE id = ? AND role = 'student'
        """,
        (student_id,),
    )
    student = cursor.fetchone()
    if not student:
        raise ValueError("student_not_found")
    if college_id is not None and student["college_id"] != college_id:
        raise ValueError("college_mismatch")
    if faculty_id is not None and student["mentor_id"] != faculty_id:
        raise ValueError("not_your_mentee")
    record = dict(student)
    record["subjects"] = decode_string_list(record.get("subjects"))
    return record


def subject_total_percent(internal1, internal2, quiz, sem_exam):
    total = float(internal1) + float(internal2) + float(quiz) + float(sem_exam)
    return round(total, 2)


def compute_aggregate_avg_marks(subject_rows):
    """Mean of per-subject totals (each out of 100). Ignores incomplete subjects."""
    totals = []
    for row in subject_rows:
        parts = [
            row.get("internal1"),
            row.get("internal2"),
            row.get("quiz"),
            row.get("sem_exam"),
        ]
        if any(part is None for part in parts):
            continue
        totals.append(subject_total_percent(*parts))
    if not totals:
        return None
    return round(sum(totals) / len(totals), 2)


def _validate_mark(field_name, value, max_value):
    if value is None:
        return None
    try:
        numeric = float(value)
    except (TypeError, ValueError):
        raise ValueError(f"invalid_{field_name}")
    if numeric < 0 or numeric > max_value:
        raise ValueError(f"invalid_{field_name}")
    return round(numeric, 2)


def _row_to_mark(row):
    if row is None:
        return None
    record = dict(row)
    total = compute_aggregate_avg_marks([record])
    record["subject_total"] = total
    return record


def get_student_subject_marks(student_id, *, faculty_id=None, college_id=None):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        student = _get_student_for_faculty(cursor, student_id, faculty_id, college_id)
        cursor.execute(
            """
            SELECT
                student_id,
                subject,
                internal1,
                internal2,
                quiz,
                sem_exam,
                recorded_by,
                updated_at
            FROM student_subject_marks
            WHERE student_id = ?
            ORDER BY subject
            """,
            (student_id,),
        )
        by_subject = {}
        for row in cursor.fetchall():
            by_subject[row["subject"]] = _row_to_mark(row)

        subjects_payload = []
        for subject_code in student.get("subjects") or []:
            stored = by_subject.get(subject_code)
            subjects_payload.append(
                {
                    "subject": subject_code,
                    "internal1": stored["internal1"] if stored else None,
                    "internal2": stored["internal2"] if stored else None,
                    "quiz": stored["quiz"] if stored else None,
                    "sem_exam": stored["sem_exam"] if stored else None,
                    "subject_total": stored["subject_total"] if stored else None,
                    "updated_at": stored["updated_at"] if stored else None,
                }
            )

        aggregate_avg = compute_aggregate_avg_marks(subjects_payload)
        if not _all_enrolled_subjects_complete(subjects_payload):
            aggregate_avg = None
        return {
            "student_id": student_id,
            "subjects": subjects_payload,
            "aggregate_avg_marks": aggregate_avg,
        }
    finally:
        conn.close()


def _all_enrolled_subjects_complete(subjects_payload):
    if not subjects_payload:
        return False
    for row in subjects_payload:
        parts = (
            row.get("internal1"),
            row.get("internal2"),
            row.get("quiz"),
            row.get("sem_exam"),
        )
        if any(part is None for part in parts):
            return False
    return True


def list_subject_marks_for_mentor(faculty_id, college_id):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            """
            SELECT id, name, email, roll_no, subjects
            FROM users
            WHERE role = 'student'
              AND college_id = ?
              AND mentor_id = ?
            ORDER BY name
            """,
            (college_id, faculty_id),
        )
        student_rows = [dict(row) for row in cursor.fetchall()]
    finally:
        conn.close()

    mentees = []
    for student in student_rows:
        student["subjects"] = decode_string_list(student.get("subjects"))
        snapshot = get_student_subject_marks(
            student["id"],
            faculty_id=faculty_id,
            college_id=college_id,
        )
        aggregate_avg = snapshot["aggregate_avg_marks"]
        if not _all_enrolled_subjects_complete(snapshot["subjects"]):
            aggregate_avg = None
        mentees.append(
            {
                **student,
                "subject_marks": snapshot["subjects"],
                "aggregate_avg_marks": aggregate_avg,
            }
        )
    return mentees


def save_student_subject_marks(
    student_id,
    *,
    faculty_id,
    college_id,
    subject_entries,
):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        student = _get_student_for_faculty(cursor, student_id, faculty_id, college_id)
        allowed = set(student.get("subjects") or [])
        if not subject_entries:
            raise ValueError("missing_subjects")

        saved_rows = []
        for entry in subject_entries:
            subject_code = entry.get("subject")
            if not subject_code or subject_code not in allowed:
                raise ValueError("invalid_subject")

            internal1 = _validate_mark("internal1", entry.get("internal1"), 20)
            internal2 = _validate_mark("internal2", entry.get("internal2"), 20)
            quiz = _validate_mark("quiz", entry.get("quiz"), 10)
            sem_exam = _validate_mark("sem_exam", entry.get("sem_exam"), 50)

            if None in (internal1, internal2, quiz, sem_exam):
                raise ValueError("incomplete_subject_marks")

            cursor.execute(
                """
                INSERT INTO student_subject_marks (
                    student_id,
                    subject,
                    internal1,
                    internal2,
                    quiz,
                    sem_exam,
                    recorded_by,
                    updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
                ON CONFLICT(student_id, subject) DO UPDATE SET
                    internal1 = excluded.internal1,
                    internal2 = excluded.internal2,
                    quiz = excluded.quiz,
                    sem_exam = excluded.sem_exam,
                    recorded_by = excluded.recorded_by,
                    updated_at = CURRENT_TIMESTAMP
                """,
                (
                    student_id,
                    subject_code,
                    internal1,
                    internal2,
                    quiz,
                    sem_exam,
                    faculty_id,
                ),
            )
            saved_rows.append(
                {
                    "subject": subject_code,
                    "internal1": internal1,
                    "internal2": internal2,
                    "quiz": quiz,
                    "sem_exam": sem_exam,
                    "subject_total": subject_total_percent(
                        internal1,
                        internal2,
                        quiz,
                        sem_exam,
                    ),
                }
            )

        conn.commit()
    except sqlite3.Error as exc:
        conn.rollback()
        raise ValueError("save_failed") from exc
    finally:
        conn.close()

    snapshot = get_student_subject_marks(
        student_id,
        faculty_id=faculty_id,
        college_id=college_id,
    )
    if _all_enrolled_subjects_complete(snapshot["subjects"]):
        aggregate_avg = snapshot["aggregate_avg_marks"]
        if aggregate_avg is not None:
            upsert_avg_marks_only(
                student_id,
                faculty_id=faculty_id,
                college_id=college_id,
                avg_marks=aggregate_avg,
            )
    else:
        snapshot["aggregate_avg_marks"] = None

    return snapshot