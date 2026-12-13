"""
Module 2 weak-area detection.

Rules (from the Module 2 specification):
- topic average = mean of the available quiz, assignment and exam scores
- a topic is WEAK when its average is below 50, or it is more than 15 points
  below the class average (performance gap)
- severity by topic average: Critical 0-35, Moderate 36-49, Mild 50-59,
  Strong 60-100

A topic that is only weak because of the performance gap but averages 60+ is
reported as Mild (a relative weakness), never Strong.

The student's overall pattern is also assigned a K-Means learner profile.
"""

from __future__ import annotations

from statistics import mean

from app.database import get_connection
from app.services.ml_learning_model import (
    PROFILE_DETAILS,
    get_topic_baselines,
    predict_profile_key,
    rule_based_profile_key,
)

WEAK_SCORE_THRESHOLD = 50.0
WEAK_GAP_THRESHOLD = -15.0
MIN_CLASS_SAMPLE = 3
TREND_STABLE_BAND = 2.0

SEVERITY_ORDER = {"Critical": 0, "Moderate": 1, "Mild": 2, "Strong": 3}


def topic_average_score(quiz, assignment, exam) -> float | None:
    """Mean of the available quiz, assignment and exam scores."""
    values = [float(value) for value in (quiz, assignment, exam) if value is not None]
    if not values:
        return None
    return round(sum(values) / len(values), 1)


def classify_severity(score: float) -> str:
    """Severity band for a topic average score."""
    if score < 36:
        return "Critical"
    if score < 50:
        return "Moderate"
    if score < 60:
        return "Mild"
    return "Strong"


def is_weak_topic(score: float, performance_gap: float | None) -> bool:
    """Threshold rule: below 50, or more than 15 points under the class average."""
    if score < WEAK_SCORE_THRESHOLD:
        return True
    return performance_gap is not None and performance_gap < WEAK_GAP_THRESHOLD


def _score_trend(score: float, previous) -> tuple[float | None, str | None]:
    if previous is None:
        return None, None
    change = round(score - float(previous), 1)
    if change > TREND_STABLE_BAND:
        return change, "improving"
    if change < -TREND_STABLE_BAND:
        return change, "declining"
    return change, "stable"


def _fetch_student_topic_rows(cursor, student_id: int):
    cursor.execute(
        """
        SELECT p.topic_id, p.quiz_score, p.assignment_score, p.exam_score,
               p.attempt_count, p.previous_avg_score,
               t.topic_name, t.difficulty_level, t.focus_areas, t.sequence_order,
               s.subject_code, s.subject_name
        FROM student_performance p
        JOIN topics t ON t.id = p.topic_id
        JOIN subjects s ON s.id = t.subject_id
        WHERE p.student_id = ?
        """,
        (student_id,),
    )
    return cursor.fetchall()


def _college_topic_averages(cursor, college_id) -> dict[int, float]:
    """Class average per topic across the college (needs MIN_CLASS_SAMPLE students)."""
    cursor.execute(
        """
        SELECT p.topic_id, p.quiz_score, p.assignment_score, p.exam_score
        FROM student_performance p
        JOIN users u ON u.id = p.student_id
        WHERE u.college_id = ?
        """,
        (college_id,),
    )
    scores_by_topic: dict[int, list[float]] = {}
    for row in cursor.fetchall():
        score = topic_average_score(
            row["quiz_score"], row["assignment_score"], row["exam_score"]
        )
        if score is not None:
            scores_by_topic.setdefault(row["topic_id"], []).append(score)
    return {
        topic_id: round(mean(scores), 1)
        for topic_id, scores in scores_by_topic.items()
        if len(scores) >= MIN_CLASS_SAMPLE
    }


def _build_topic(row, college_averages: dict[int, float], baselines: dict[str, float]):
    score = topic_average_score(
        row["quiz_score"], row["assignment_score"], row["exam_score"]
    )
    if score is None:
        return None

    class_average = college_averages.get(row["topic_id"])
    class_source = "college" if class_average is not None else None
    if class_average is None:
        class_average = baselines.get(f"{row['subject_code']}::{row['topic_name']}")
        class_source = "dataset" if class_average is not None else None

    gap = round(score - class_average, 1) if class_average is not None else None
    weak = is_weak_topic(score, gap)
    severity = classify_severity(score)
    if weak and severity == "Strong":
        severity = "Mild"
    change, direction = _score_trend(score, row["previous_avg_score"])

    return {
        "topic_id": row["topic_id"],
        "subject_code": row["subject_code"],
        "subject": row["subject_name"],
        "topic": row["topic_name"],
        "difficulty": row["difficulty_level"],
        "focus": row["focus_areas"] or "",
        "sequence_order": row["sequence_order"],
        "quiz_score": row["quiz_score"],
        "assignment_score": row["assignment_score"],
        "exam_score": row["exam_score"],
        "score": score,
        "class_average": class_average,
        "class_average_source": class_source,
        "performance_gap": gap,
        "weakness_score": round(min(1.0, max(0.0, 1 - score / 100)), 2),
        "score_change": change,
        "score_trend": direction,
        "attempt_count": row["attempt_count"],
        "severity": severity,
        "is_weak": weak,
    }


def _summarize_subjects(topics: list[dict]):
    by_subject: dict[str, list[dict]] = {}
    for topic in topics:
        by_subject.setdefault(topic["subject_code"], []).append(topic)

    weak_subjects = []
    strong_subjects = []
    for code, subject_topics in by_subject.items():
        weak = [topic for topic in subject_topics if topic["is_weak"]]
        subject_avg = round(mean(topic["score"] for topic in subject_topics), 1)
        base = {
            "subject_code": code,
            "subject": subject_topics[0]["subject"],
            "subject_avg": subject_avg,
            "topic_count": len(subject_topics),
        }
        if weak:
            worst = min(weak, key=lambda topic: SEVERITY_ORDER[topic["severity"]])
            weak_subjects.append(
                {
                    **base,
                    "weak_topic_count": len(weak),
                    "severity": worst["severity"],
                    "weak_topics": [
                        topic["topic"] for topic in sorted(weak, key=lambda t: t["score"])
                    ],
                }
            )
        else:
            strong_subjects.append(base)

    weak_subjects.sort(key=lambda item: (SEVERITY_ORDER[item["severity"]], item["subject_avg"]))
    strong_subjects.sort(key=lambda item: -item["subject_avg"])
    return weak_subjects, strong_subjects


def _learning_profile(topics: list[dict]) -> dict:
    def _mean_of(key: str) -> float:
        values = [topic[key] for topic in topics if topic[key] is not None]
        return round(mean(values), 1) if values else 0.0

    weak_percent = round(100 * sum(1 for t in topics if t["is_weak"]) / len(topics), 1)
    features = [
        _mean_of("quiz_score"),
        _mean_of("assignment_score"),
        _mean_of("exam_score"),
        weak_percent,
    ]
    key = predict_profile_key(features)
    source = "k_means"
    if key is None:
        key = rule_based_profile_key(mean(topic["score"] for topic in topics))
        source = "rule_based"
    # Guard: a student with a Critical topic is never labelled a consistent
    # performer, even when the cluster boundary is close.
    if "consistent" == key and any("Critical" == topic["severity"] for topic in topics if topic["is_weak"]):
        key = "developing"
        source = f"{source}_adjusted"
    return {"key": key, "source": source, **PROFILE_DETAILS[key]}


def analyze_student(student_id: int) -> dict | None:
    """
    Detect weak subjects and topics for one student.

    Returns None when the student does not exist. When the student has no
    topic-level scores, ``has_data`` is False and the lists are empty.
    """
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            """
            SELECT id, name, roll_no, college_id, mentor_id
            FROM users WHERE id = ? AND role = 'student'
            """,
            (student_id,),
        )
        student_row = cursor.fetchone()
        if student_row is None:
            return None
        student = dict(student_row)
        rows = _fetch_student_topic_rows(cursor, student_id)
        college_averages = (
            _college_topic_averages(cursor, student["college_id"])
            if student["college_id"] is not None
            else {}
        )
    finally:
        conn.close()

    baselines = get_topic_baselines()
    topics = [
        topic
        for topic in (_build_topic(row, college_averages, baselines) for row in rows)
        if topic is not None
    ]

    if not topics:
        return {
            "student": student,
            "has_data": False,
            "topics": [],
            "weak_topics": [],
            "weak_subjects": [],
            "strong_subjects": [],
            "learning_profile": None,
        }

    weak_topics = sorted(
        (topic for topic in topics if topic["is_weak"]),
        key=lambda topic: (
            topic["score"],
            topic["performance_gap"] if topic["performance_gap"] is not None else 0,
        ),
    )
    for priority, topic in enumerate(weak_topics, start=1):
        topic["priority"] = priority

    weak_subjects, strong_subjects = _summarize_subjects(topics)
    return {
        "student": student,
        "has_data": True,
        "topics": topics,
        "weak_topics": weak_topics,
        "weak_subjects": weak_subjects,
        "strong_subjects": strong_subjects,
        "learning_profile": _learning_profile(topics),
    }
