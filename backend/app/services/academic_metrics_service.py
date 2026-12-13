import sqlite3

from app.database import get_connection
from app.services.faculty_profile import decode_string_list


def _attendance_percent(total_classes, attended_classes):
    total = int(total_classes or 0)
    attended = int(attended_classes or 0)
    if total <= 0:
        return 0.0
    attended = max(0, min(attended, total))
    return round((attended / total) * 100, 2)


def _subject_rows_for_aggregate(cursor, student_id, subjects_field):
    subjects = decode_string_list(subjects_field)
    if not subjects:
        return []
    cursor.execute(
        """
        SELECT subject, internal1, internal2, quiz, sem_exam
        FROM student_subject_marks
        WHERE student_id = ?
        """,
        (student_id,),
    )
    by_subject = {row["subject"]: dict(row) for row in cursor.fetchall()}
    rows = []
    for subject_code in subjects:
        stored = by_subject.get(subject_code)
        if stored is None:
            return []
        rows.append(stored)
    return rows


def resolve_live_avg_marks(cursor, student_id, subjects_field, stored_avg):
    """
  When all enrolled subjects have marks, use Marks Management aggregate for risk.
    """
    if not _avg_marks_synced_from_subject_marks(cursor, student_id, subjects_field):
        return stored_avg, False
    subject_rows = _subject_rows_for_aggregate(cursor, student_id, subjects_field)
    if not subject_rows:
        return stored_avg, False
    from app.services.student_marks_service import compute_aggregate_avg_marks

    aggregate = compute_aggregate_avg_marks(subject_rows)
    if aggregate is None:
        return stored_avg, False
    return aggregate, True


def persist_subject_marks_aggregate_to_metrics(
    student_id,
    *,
    faculty_id,
    college_id,
):
    """
    Push Marks Management aggregate into student_academic_metrics for risk prediction.
    """
    conn = get_connection()
    cursor = conn.cursor()
    try:
        _get_student_for_faculty(cursor, student_id, faculty_id, college_id)
        cursor.execute(
            "SELECT subjects FROM users WHERE id = ?",
            (student_id,),
        )
        profile = cursor.fetchone()
        if not profile:
            return None

        cursor.execute(
            """
            SELECT avg_marks, previous_term_avg_marks, marks_trend
            FROM student_academic_metrics
            WHERE student_id = ?
            """,
            (student_id,),
        )
        metrics = cursor.fetchone()
        record = {
            "student_id": student_id,
            "subjects": profile["subjects"],
            "avg_marks": metrics["avg_marks"] if metrics else None,
            "previous_term_avg_marks": (
                metrics["previous_term_avg_marks"] if metrics else None
            ),
            "marks_trend": metrics["marks_trend"] if metrics else 0,
        }
        record = apply_live_marks_to_metrics_record(cursor, record)
        live_avg, synced = resolve_live_avg_marks(
            cursor,
            student_id,
            profile["subjects"],
            record.get("avg_marks"),
        )
        if not synced or live_avg is None:
            return None

        if metrics is None:
            upsert_avg_marks_only(
                student_id,
                faculty_id=faculty_id,
                college_id=college_id,
                avg_marks=live_avg,
            )
            return live_avg

        cursor.execute(
            """
            UPDATE student_academic_metrics
            SET
                avg_marks = ?,
                marks_trend = ?,
                recorded_by = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE student_id = ?
            """,
            (
                live_avg,
                record.get("marks_trend"),
                faculty_id,
                student_id,
            ),
        )
        conn.commit()
        return live_avg
    except sqlite3.Error as exc:
        conn.rollback()
        raise ValueError("save_failed") from exc
    finally:
        conn.close()


def apply_live_marks_to_metrics_record(cursor, record):
    student_id = record.get("student_id")
    subjects_field = record.get("subjects")
    stored_avg = record.get("avg_marks")
    live_avg, synced = resolve_live_avg_marks(
        cursor,
        student_id,
        subjects_field,
        stored_avg,
    )
    if not synced or live_avg is None:
        return record
    record["avg_marks"] = live_avg
    previous_term = record.get("previous_term_avg_marks")
    if previous_term is not None:
        record["marks_trend"] = round(float(live_avg) - float(previous_term), 2)
    return record


def _avg_marks_synced_from_subject_marks(cursor, student_id, subjects_field):
    subjects = decode_string_list(subjects_field)
    if not subjects:
        return False
    cursor.execute(
        """
        SELECT subject, internal1, internal2, quiz, sem_exam
        FROM student_subject_marks
        WHERE student_id = ?
        """,
        (student_id,),
    )
    by_subject = {row["subject"]: dict(row) for row in cursor.fetchall()}
    for subject_code in subjects:
        row = by_subject.get(subject_code)
        if row is None:
            return False
        if any(row.get(field) is None for field in ("internal1", "internal2", "quiz", "sem_exam")):
            return False
    return True


FIRST_TERM_SEMESTER_VALUES = frozenset({"year-1", "sem-1"})


def _is_first_term_semester(current_semester):
    if not current_semester:
        return False
    return str(current_semester).strip().lower() in FIRST_TERM_SEMESTER_VALUES


def _is_first_term_student(cursor, student_id):
    cursor.execute(
        "SELECT current_semester FROM users WHERE id = ?",
        (student_id,),
    )
    row = cursor.fetchone()
    if not row:
        return False
    return _is_first_term_semester(row["current_semester"])


def _academic_data_complete(record):
    return (
        record.get("total_classes") is not None
        and record.get("attended_classes") is not None
        and record.get("avg_marks") is not None
    )


def _row_to_metrics(row):
    if row is None:
        return None
    record = dict(row)
    total = record.get("total_classes") or 0
    attended = record.get("attended_classes") or 0
    record["attendance_percent"] = _attendance_percent(total, attended)
    return record


def _get_student_for_faculty(cursor, student_id, faculty_id, college_id):
    cursor.execute(
        """
        SELECT id, name, email, roll_no, college_id, mentor_id, role, status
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
    if faculty_id is not None:
        if student["mentor_id"] != faculty_id:
            raise ValueError("not_your_mentee")
    return dict(student)


def get_metrics(student_id, *, faculty_id=None, college_id=None):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        _get_student_for_faculty(cursor, student_id, faculty_id, college_id)
        cursor.execute(
            """
            SELECT
                student_id,
                total_classes,
                attended_classes,
                avg_marks,
                previous_term_avg_marks,
                assignment_delay_count,
                marks_trend,
                past_failures,
                recorded_by,
                updated_at
            FROM student_academic_metrics
            WHERE student_id = ?
            """,
            (student_id,),
        )
        row = cursor.fetchone()
        metrics = _row_to_metrics(row)
        cursor.execute(
            """
            SELECT subjects, current_semester
            FROM users
            WHERE id = ?
            """,
            (student_id,),
        )
        profile_row = cursor.fetchone()
        synced = _avg_marks_synced_from_subject_marks(
            cursor,
            student_id,
            profile_row["subjects"] if profile_row else None,
        )
        if metrics is None:
            metrics = {
                "student_id": student_id,
                "attendance_percent": 0.0,
            }
        metrics["avg_marks_synced_from_marks"] = synced
        if profile_row:
            metrics["current_semester"] = profile_row["current_semester"]
            metrics["is_first_term"] = _is_first_term_semester(
                profile_row["current_semester"]
            )
        else:
            metrics["is_first_term"] = False
        return metrics
    finally:
        conn.close()


def list_metrics_for_mentor(faculty_id, college_id):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            """
            SELECT
                u.id AS student_id,
                u.name,
                u.email,
                u.roll_no,
                u.department,
                u.programme,
                u.current_semester,
                u.section_batch,
                u.subjects,
                m.total_classes,
                m.attended_classes,
                m.avg_marks,
                m.previous_term_avg_marks,
                m.assignment_delay_count,
                m.marks_trend,
                m.past_failures,
                m.recorded_by,
                m.updated_at
            FROM users u
            LEFT JOIN student_academic_metrics m ON m.student_id = u.id
            WHERE u.role = 'student'
              AND u.college_id = ?
              AND u.mentor_id = ?
            ORDER BY u.name
            """,
            (college_id, faculty_id),
        )
        rows = []
        for row in cursor.fetchall():
            item = dict(row)
            item["attendance_percent"] = _attendance_percent(
                item.get("total_classes"),
                item.get("attended_classes"),
            )
            item["has_metrics"] = item.get("total_classes") is not None
            item["data_complete"] = _academic_data_complete(item)
            item["avg_marks_synced_from_marks"] = _avg_marks_synced_from_subject_marks(
                cursor,
                item["student_id"],
                item.get("subjects"),
            )
            rows.append(item)
        return rows
    finally:
        conn.close()


def upsert_metrics(
    student_id,
    *,
    faculty_id,
    college_id,
    total_classes,
    attended_classes,
    avg_marks,
    previous_term_avg_marks,
    assignment_delay_count,
    marks_trend,
    past_failures,
):
    total_classes = int(total_classes or 0)
    attended_classes = int(attended_classes or 0)
    assignment_delay_count = int(assignment_delay_count or 0)
    past_failures = int(past_failures or 0)
    if total_classes < 0 or attended_classes < 0:
        raise ValueError("invalid_attendance")
    if attended_classes > total_classes:
        raise ValueError("attended_exceeds_total")
    if avg_marks is not None:
        avg_marks = float(avg_marks)
        if avg_marks < 0 or avg_marks > 100:
            raise ValueError("invalid_avg_marks")
    if assignment_delay_count < 0 or past_failures < 0:
        raise ValueError("invalid_counts")

    conn = get_connection()
    cursor = conn.cursor()
    try:
        _get_student_for_faculty(cursor, student_id, faculty_id, college_id)
        first_term = _is_first_term_student(cursor, student_id)
        previous_term_value = None
        if not first_term and previous_term_avg_marks not in (None, ""):
            previous_term_value = float(previous_term_avg_marks)
            if previous_term_value < 0 or previous_term_value > 100:
                raise ValueError("invalid_previous_term_avg_marks")

        if first_term:
            marks_trend = 0.0
        elif previous_term_value is not None and avg_marks is not None:
            marks_trend = round(float(avg_marks) - previous_term_value, 2)
        else:
            marks_trend = float(marks_trend or 0)

        cursor.execute(
            """
            INSERT INTO student_academic_metrics (
                student_id,
                total_classes,
                attended_classes,
                avg_marks,
                previous_term_avg_marks,
                assignment_delay_count,
                marks_trend,
                past_failures,
                recorded_by,
                updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(student_id) DO UPDATE SET
                total_classes = excluded.total_classes,
                attended_classes = excluded.attended_classes,
                avg_marks = excluded.avg_marks,
                previous_term_avg_marks = excluded.previous_term_avg_marks,
                assignment_delay_count = excluded.assignment_delay_count,
                marks_trend = excluded.marks_trend,
                past_failures = excluded.past_failures,
                recorded_by = excluded.recorded_by,
                updated_at = CURRENT_TIMESTAMP
            """,
            (
                student_id,
                total_classes,
                attended_classes,
                avg_marks,
                previous_term_value,
                assignment_delay_count,
                marks_trend,
                past_failures,
                faculty_id,
            ),
        )
        conn.commit()
    except sqlite3.Error as exc:
        conn.rollback()
        raise ValueError("save_failed") from exc
    finally:
        conn.close()

    return get_metrics(student_id, faculty_id=faculty_id, college_id=college_id)


def upsert_avg_marks_only(
    student_id,
    *,
    faculty_id,
    college_id,
    avg_marks,
):
    if avg_marks is None:
        return get_metrics(student_id, faculty_id=faculty_id, college_id=college_id)

    avg_marks = float(avg_marks)
    if avg_marks < 0 or avg_marks > 100:
        raise ValueError("invalid_avg_marks")

    conn = get_connection()
    cursor = conn.cursor()
    try:
        _get_student_for_faculty(cursor, student_id, faculty_id, college_id)
        cursor.execute(
            """
            SELECT marks_trend, previous_term_avg_marks
            FROM student_academic_metrics
            WHERE student_id = ?
            """,
            (student_id,),
        )
        existing = cursor.fetchone()
        previous_term = None
        marks_trend = 0.0
        if existing:
            previous_term = existing["previous_term_avg_marks"]
            marks_trend = float(existing["marks_trend"] or 0)
        if previous_term is not None:
            marks_trend = round(float(avg_marks) - float(previous_term), 2)

        cursor.execute(
            """
            INSERT INTO student_academic_metrics (
                student_id,
                total_classes,
                attended_classes,
                avg_marks,
                assignment_delay_count,
                marks_trend,
                past_failures,
                recorded_by,
                updated_at
            )
            VALUES (?, 0, 0, ?, 0, ?, 0, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(student_id) DO UPDATE SET
                avg_marks = excluded.avg_marks,
                marks_trend = excluded.marks_trend,
                recorded_by = excluded.recorded_by,
                updated_at = CURRENT_TIMESTAMP
            """,
            (student_id, avg_marks, marks_trend, faculty_id),
        )
        conn.commit()
    except sqlite3.Error as exc:
        conn.rollback()
        raise ValueError("save_failed") from exc
    finally:
        conn.close()

    return get_metrics(student_id, faculty_id=faculty_id, college_id=college_id)