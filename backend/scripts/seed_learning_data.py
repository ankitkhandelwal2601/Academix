"""
Seed Module 2 data: learning catalog and demo-student topic performance.

Idempotent: safe to run on every startup. Resource links are search URLs
built from the resource title (YouTube / Google), not hand-picked pages.

Usage (from backend/):
    venv\\Scripts\\python.exe scripts/seed_learning_data.py
"""

from __future__ import annotations

import sys
from pathlib import Path
from urllib.parse import quote_plus

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.database import get_connection, init_db  # noqa: E402
from scripts.learning_catalog_data import CATALOG, DEMO_TOPIC_SCORES  # noqa: E402

DEMO_STUDENT_EMAIL = "student@college.edu"
DEMO_FACULTY_EMAIL = "faculty@college.edu"


def build_resource_url(resource_type: str, title: str) -> str:
    """Search link for a catalog resource title."""
    query = quote_plus(title)
    if "video" == resource_type:
        return f"https://www.youtube.com/results?search_query={query}"
    if "pdf" == resource_type:
        return f"https://www.google.com/search?q={query}+filetype%3Apdf"
    return f"https://www.google.com/search?q={query}"


def _seed_catalog(cursor) -> None:
    for subject in CATALOG:
        cursor.execute(
            """
            INSERT INTO subjects (subject_code, subject_name, department)
            VALUES (?, ?, ?)
            ON CONFLICT(subject_code) DO UPDATE SET
                subject_name = excluded.subject_name,
                department = excluded.department
            """,
            (subject["code"], subject["name"], subject["department"]),
        )
        cursor.execute(
            "SELECT id FROM subjects WHERE subject_code = ?", (subject["code"],)
        )
        subject_id = cursor.fetchone()["id"]

        for order, topic in enumerate(subject["topics"], start=1):
            cursor.execute(
                """
                INSERT INTO topics
                    (subject_id, topic_name, difficulty_level, focus_areas, sequence_order)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(subject_id, topic_name) DO UPDATE SET
                    difficulty_level = excluded.difficulty_level,
                    focus_areas = excluded.focus_areas,
                    sequence_order = excluded.sequence_order
                """,
                (subject_id, topic["name"], topic["difficulty"], topic["focus"], order),
            )
            cursor.execute(
                "SELECT id FROM topics WHERE subject_id = ? AND topic_name = ?",
                (subject_id, topic["name"]),
            )
            topic_id = cursor.fetchone()["id"]

            for resource_type, title in topic["resources"]:
                cursor.execute(
                    """
                    INSERT INTO learning_resources (topic_id, resource_type, title, url)
                    VALUES (?, ?, ?, ?)
                    ON CONFLICT(topic_id, title) DO NOTHING
                    """,
                    (topic_id, resource_type, title, build_resource_url(resource_type, title)),
                )
            for question_text, difficulty in topic["questions"]:
                cursor.execute(
                    """
                    INSERT INTO practice_questions (topic_id, question_text, difficulty)
                    VALUES (?, ?, ?)
                    ON CONFLICT(topic_id, question_text) DO NOTHING
                    """,
                    (topic_id, question_text, difficulty),
                )


def _seed_demo_performance(cursor) -> None:
    cursor.execute(
        "SELECT id FROM users WHERE email = ? AND role = 'student'",
        (DEMO_STUDENT_EMAIL,),
    )
    student = cursor.fetchone()
    if student is None:
        return
    cursor.execute("SELECT id FROM users WHERE email = ?", (DEMO_FACULTY_EMAIL,))
    faculty = cursor.fetchone()
    recorded_by = faculty["id"] if faculty else None

    for (subject_code, topic_name), scores in DEMO_TOPIC_SCORES.items():
        quiz, assignment, exam, attempts, previous_avg = scores
        cursor.execute(
            """
            SELECT t.id FROM topics t
            JOIN subjects s ON s.id = t.subject_id
            WHERE s.subject_code = ? AND t.topic_name = ?
            """,
            (subject_code, topic_name),
        )
        topic = cursor.fetchone()
        if topic is None:
            continue
        cursor.execute(
            """
            INSERT INTO student_performance
                (student_id, topic_id, quiz_score, assignment_score, exam_score,
                 attempt_count, previous_avg_score, recorded_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(student_id, topic_id) DO NOTHING
            """,
            (student["id"], topic["id"], quiz, assignment, exam, attempts, previous_avg, recorded_by),
        )


def seed_learning_data() -> None:
    """Load the learning catalog and the demo student's topic scores."""
    conn = get_connection()
    cursor = conn.cursor()
    try:
        _seed_catalog(cursor)
        _seed_demo_performance(cursor)
        conn.commit()
    finally:
        conn.close()


if __name__ == "__main__":
    init_db()
    seed_learning_data()
    print("Learning catalog and demo topic performance seeded.")
