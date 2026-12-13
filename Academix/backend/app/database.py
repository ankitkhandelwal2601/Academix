import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "database.db"

USER_ROLES = (
    "student",
    "faculty",
    "college_admin",
    "super_admin",
)

USER_STATUSES = (
    "pending",
    "active",
    "rejected",
    "suspended",
)


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS colleges (
            college_id INTEGER PRIMARY KEY AUTOINCREMENT,
            college_name TEXT NOT NULL,
            college_code TEXT NOT NULL UNIQUE,
            status TEXT NOT NULL DEFAULT 'active'
                CHECK(status IN ('active', 'suspended')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    role_check = ", ".join(f"'{role}'" for role in USER_ROLES)
    status_check = ", ".join(f"'{status}'" for status in USER_STATUSES)

    cursor.execute(
        f"""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            roll_no TEXT,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ({role_check})),
            college_id INTEGER,
            status TEXT NOT NULL DEFAULT 'pending'
                CHECK(status IN ({status_check})),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            created_by INTEGER,
            FOREIGN KEY (college_id) REFERENCES colleges (college_id),
            FOREIGN KEY (created_by) REFERENCES users (id)
        )
        """
    )

    _ensure_user_profile_columns(cursor)
    _ensure_student_academic_metrics_table(cursor)
    _ensure_student_academic_metrics_columns(cursor)
    _ensure_student_subject_marks_table(cursor)
    _ensure_learning_tables(cursor)

    conn.commit()
    conn.close()


def _ensure_learning_tables(cursor):
    """
    Module 2 (Personalized Learning Recommendation) tables.

    - subjects / topics / learning_resources / practice_questions: content catalog
    - student_performance: topic-level quiz, assignment and exam scores
    - learning_recommendations: per-student weak-topic tracking for progress
    """
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS subjects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            subject_code TEXT NOT NULL UNIQUE,
            subject_name TEXT NOT NULL,
            department TEXT
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS topics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            subject_id INTEGER NOT NULL,
            topic_name TEXT NOT NULL,
            difficulty_level TEXT NOT NULL DEFAULT 'medium'
                CHECK(difficulty_level IN ('easy', 'medium', 'hard')),
            focus_areas TEXT,
            sequence_order INTEGER NOT NULL DEFAULT 0,
            UNIQUE (subject_id, topic_name),
            FOREIGN KEY (subject_id) REFERENCES subjects (id) ON DELETE CASCADE
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS student_performance (
            student_id INTEGER NOT NULL,
            topic_id INTEGER NOT NULL,
            quiz_score REAL CHECK(quiz_score IS NULL OR quiz_score BETWEEN 0 AND 100),
            assignment_score REAL
                CHECK(assignment_score IS NULL OR assignment_score BETWEEN 0 AND 100),
            exam_score REAL CHECK(exam_score IS NULL OR exam_score BETWEEN 0 AND 100),
            attempt_count INTEGER NOT NULL DEFAULT 0 CHECK(attempt_count >= 0),
            previous_avg_score REAL,
            recorded_by INTEGER,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (student_id, topic_id),
            FOREIGN KEY (student_id) REFERENCES users (id) ON DELETE CASCADE,
            FOREIGN KEY (topic_id) REFERENCES topics (id) ON DELETE CASCADE,
            FOREIGN KEY (recorded_by) REFERENCES users (id)
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS learning_resources (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            topic_id INTEGER NOT NULL,
            resource_type TEXT NOT NULL
                CHECK(resource_type IN ('video', 'pdf', 'notes', 'article')),
            title TEXT NOT NULL,
            url TEXT NOT NULL,
            UNIQUE (topic_id, title),
            FOREIGN KEY (topic_id) REFERENCES topics (id) ON DELETE CASCADE
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS practice_questions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            topic_id INTEGER NOT NULL,
            question_text TEXT NOT NULL,
            difficulty TEXT NOT NULL DEFAULT 'medium'
                CHECK(difficulty IN ('easy', 'medium', 'hard')),
            UNIQUE (topic_id, question_text),
            FOREIGN KEY (topic_id) REFERENCES topics (id) ON DELETE CASCADE
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS learning_recommendations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            topic_id INTEGER NOT NULL,
            recommendation_text TEXT NOT NULL,
            priority INTEGER NOT NULL DEFAULT 1,
            severity TEXT NOT NULL,
            baseline_score REAL,
            latest_score REAL,
            status TEXT NOT NULL DEFAULT 'active'
                CHECK(status IN ('active', 'resolved')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (student_id, topic_id),
            FOREIGN KEY (student_id) REFERENCES users (id) ON DELETE CASCADE,
            FOREIGN KEY (topic_id) REFERENCES topics (id) ON DELETE CASCADE
        )
        """
    )


def _ensure_student_academic_metrics_table(cursor):
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS student_academic_metrics (
            student_id INTEGER PRIMARY KEY,
            total_classes INTEGER NOT NULL DEFAULT 0 CHECK(total_classes >= 0),
            attended_classes INTEGER NOT NULL DEFAULT 0 CHECK(attended_classes >= 0),
            avg_marks REAL,
            assignment_delay_count INTEGER NOT NULL DEFAULT 0
                CHECK(assignment_delay_count >= 0),
            marks_trend REAL NOT NULL DEFAULT 0,
            past_failures INTEGER NOT NULL DEFAULT 0 CHECK(past_failures >= 0),
            recorded_by INTEGER,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (student_id) REFERENCES users (id) ON DELETE CASCADE,
            FOREIGN KEY (recorded_by) REFERENCES users (id)
        )
        """
    )


def _ensure_student_academic_metrics_columns(cursor):
    cursor.execute("PRAGMA table_info(student_academic_metrics)")
    existing = {row[1] for row in cursor.fetchall()}
    if "previous_term_avg_marks" not in existing:
        cursor.execute(
            "ALTER TABLE student_academic_metrics "
            "ADD COLUMN previous_term_avg_marks REAL"
        )


def _ensure_student_subject_marks_table(cursor):
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS student_subject_marks (
            student_id INTEGER NOT NULL,
            subject TEXT NOT NULL,
            internal1 REAL,
            internal2 REAL,
            quiz REAL,
            sem_exam REAL,
            recorded_by INTEGER,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (student_id, subject),
            FOREIGN KEY (student_id) REFERENCES users (id) ON DELETE CASCADE,
            FOREIGN KEY (recorded_by) REFERENCES users (id)
        )
        """
    )


def _ensure_user_profile_columns(cursor):
    cursor.execute("PRAGMA table_info(users)")
    existing = {row[1] for row in cursor.fetchall()}
    profile_columns = {
        "employee_id": "TEXT",
        "department": "TEXT",
        "date_of_joining": "TEXT",
        "phone": "TEXT",
        "designation": "TEXT",
        "subjects": "TEXT",
        "classrooms": "TEXT",
        "programme": "TEXT",
        "current_semester": "TEXT",
        "section_batch": "TEXT",
        "mentor_id": "INTEGER",
        "is_class_mentor": "INTEGER",
        "mentored_section": "TEXT",
    }
    for column_name, column_type in profile_columns.items():
        if column_name not in existing:
            cursor.execute(
                f"ALTER TABLE users ADD COLUMN {column_name} {column_type}"
            )