"""
Module 2 AI recommendation engine.

Turns weak-area detection output into a personalised learning plan:
- content-based filtering: weak topic -> catalog resources and practice questions
- severity-based actions (Critical / Moderate / Mild)
- learning path (weak topics in catalog order, plus the next topic to reinforce)
- study plan scaled by severity and the K-Means learner profile
- progress tracking against the baseline captured when recommendations were created
- Module 1 link: the student's risk level raises intervention priority
"""

from __future__ import annotations

from statistics import mean

from app.database import get_connection
from app.services.risk_prediction_service import build_risk_payload_for_student
from app.services.weak_area_detection import SEVERITY_ORDER, analyze_student

SEVERITY_ACTIONS = {
    "Critical": [
        "Start from the fundamentals",
        "Watch the introductory videos",
        "Complete basic exercises",
        "Follow a 2-hour daily study plan",
        "Request help from your faculty mentor",
    ],
    "Moderate": [
        "Review the core concepts",
        "Practice 10-15 questions daily",
        "Focus on the weak sub-topics",
        "Do a weekly progress check",
    ],
    "Mild": [
        "Do a quick revision of the concepts",
        "Practice 5 questions",
        "Maintain your current performance",
    ],
}

PLAN_RULES = {
    "Critical": {"hours": 2.0, "weeks": 2, "practice": 10},
    "Moderate": {"hours": 1.5, "weeks": 2, "practice": 12},
    "Mild": {"hours": 1.0, "weeks": 1, "practice": 5},
}

STRATEGY_TEXT = {
    "Critical": "Start {subject} from the fundamentals, move to basic exercises, and ask your mentor for help early.",
    "Moderate": "Review the core concepts of {subject}, then practice daily and check progress every week.",
    "Mild": "Do a quick revision of {subject} and keep practising to hold your current level.",
}

QUESTION_ORDER = {
    "Critical": ("easy", "medium", "hard"),
    "Moderate": ("medium", "easy", "hard"),
    "Mild": ("medium", "hard", "easy"),
}

HOURS_ADJUSTMENT = {"foundational": 0.5, "developing": 0.0, "consistent": -0.5}
MIN_STUDY_HOURS = 1.0
QUESTIONS_PER_TOPIC = 3
MAX_TOPIC_RECOMMENDATIONS = 3
STUDY_DAYS = ("Mon", "Tue", "Wed", "Thu", "Fri")
RISK_ELEVATED_LEVELS = ("Medium", "High")


def _plural(count: int, word: str) -> str:
    return f"{count} {word}" if 1 == count else f"{count} {word}s"


def _plural_hours(hours: float) -> str:
    return f"{hours:g} {'hour' if 1 == hours else 'hours'}"


def _topic_recommendation_text(topic: dict) -> str:
    rules = PLAN_RULES[topic["severity"]]
    focus = f" ({topic['focus']})" if topic["focus"] else ""
    return (
        f"Study {topic['topic']}{focus}; practice {rules['practice']} questions on it; "
        f"{SEVERITY_ACTIONS[topic['severity']][0].lower()}."
    )


def _load_topic_assets(cursor, topic_ids: list[int]):
    resources: dict[int, list[dict]] = {topic_id: [] for topic_id in topic_ids}
    questions: dict[int, list[dict]] = {topic_id: [] for topic_id in topic_ids}
    if not topic_ids:
        return resources, questions

    placeholders = ",".join("?" for _ in topic_ids)
    cursor.execute(
        f"""
        SELECT topic_id, resource_type, title, url
        FROM learning_resources WHERE topic_id IN ({placeholders}) ORDER BY id
        """,
        tuple(topic_ids),
    )
    for row in cursor.fetchall():
        resources[row["topic_id"]].append(
            {"type": row["resource_type"], "title": row["title"], "url": row["url"]}
        )
    cursor.execute(
        f"""
        SELECT topic_id, question_text, difficulty
        FROM practice_questions WHERE topic_id IN ({placeholders}) ORDER BY id
        """,
        tuple(topic_ids),
    )
    for row in cursor.fetchall():
        questions[row["topic_id"]].append(
            {"text": row["question_text"], "difficulty": row["difficulty"]}
        )
    return resources, questions


def _load_subject_sequences(cursor, subject_codes: list[str]) -> dict[str, list[dict]]:
    sequences: dict[str, list[dict]] = {code: [] for code in subject_codes}
    if not subject_codes:
        return sequences
    placeholders = ",".join("?" for _ in subject_codes)
    cursor.execute(
        f"""
        SELECT s.subject_code, t.id AS topic_id, t.topic_name
        FROM topics t JOIN subjects s ON s.id = t.subject_id
        WHERE s.subject_code IN ({placeholders})
        ORDER BY s.subject_code, t.sequence_order
        """,
        tuple(subject_codes),
    )
    for row in cursor.fetchall():
        sequences[row["subject_code"]].append(
            {"topic_id": row["topic_id"], "topic": row["topic_name"]}
        )
    return sequences


def _order_questions(questions: list[dict], severity: str) -> list[dict]:
    rank = {difficulty: index for index, difficulty in enumerate(QUESTION_ORDER[severity])}
    ordered = sorted(questions, key=lambda question: rank.get(question["difficulty"], 99))
    return ordered[:QUESTIONS_PER_TOPIC]


def _build_learning_path(weak_subject: dict, sequence: list[dict], topics_by_id: dict):
    weak_names = set(weak_subject["weak_topics"])
    weak_indexes = [i for i, entry in enumerate(sequence) if entry["topic"] in weak_names]
    if not weak_indexes:
        return None
    next_index = max(weak_indexes) + 1

    steps = []
    for index, entry in enumerate(sequence):
        is_focus = index in weak_indexes
        if not is_focus and index != next_index:
            continue
        topic = topics_by_id.get(entry["topic_id"])
        steps.append(
            {
                "order": len(steps) + 1,
                "topic": entry["topic"],
                "kind": "focus" if is_focus else "next",
                "severity": topic["severity"] if topic and is_focus else None,
                "score": topic["score"] if topic else None,
            }
        )
    return {
        "subject": weak_subject["subject"],
        "subject_code": weak_subject["subject_code"],
        "steps": steps,
    }


def _build_study_plan(weak_subject: dict, profile_key: str | None) -> dict:
    severity = weak_subject["severity"]
    rules = PLAN_RULES[severity]
    hours = max(MIN_STUDY_HOURS, rules["hours"] + HOURS_ADJUSTMENT.get(profile_key, 0.0))
    weeks = rules["weeks"]
    focus_topics = weak_subject["weak_topics"]

    schedule = [
        {"day": day, "activity": f"Study {focus_topics[index % len(focus_topics)]}"}
        for index, day in enumerate(STUDY_DAYS)
    ]
    schedule.append(
        {"day": "Sat", "activity": f"Practice {rules['practice']} questions on your weak topics"}
    )
    schedule.append({"day": "Sun", "activity": "Revise notes and self-check progress"})

    return {
        "subject": weak_subject["subject"],
        "subject_code": weak_subject["subject_code"],
        "severity": severity,
        "hours_per_day": hours,
        "duration_weeks": weeks,
        "summary": (
            f"{_plural_hours(hours)} daily on {weak_subject['subject']} "
            f"for {_plural(weeks, 'week')}"
        ),
        "strategy": STRATEGY_TEXT[severity].format(subject=weak_subject["subject"]),
        "focus_topics": focus_topics,
        "weekly_schedule": schedule,
        "checkpoint": f"Weekly check: re-attempt {focus_topics[0]} questions and compare with last week.",
    }


def _risk_context(student_id: int) -> dict | None:
    risk = build_risk_payload_for_student(student_id)
    if not risk:
        return None
    level = risk.get("risk_level")
    return {
        "risk_score": risk.get("risk_score"),
        "risk_level": level,
        "at_risk": level in RISK_ELEVATED_LEVELS,
    }


def _build_intervention(risk: dict | None, weak_topics: list[dict]) -> dict | None:
    if not risk or not risk["at_risk"] or not weak_topics:
        return None
    first = weak_topics[0]
    return {
        "priority": "high" if "High" == risk["risk_level"] else "elevated",
        "message": (
            f"Risk Prediction flagged a {risk['risk_level']} academic risk. "
            f"Start with {first['topic']} ({first['subject']}) and ask your mentor for a progress check."
        ),
    }


def _compose_plan(analysis: dict) -> dict:
    student = analysis["student"]
    weak_topics = analysis["weak_topics"]
    weak_subjects = analysis["weak_subjects"]
    profile = analysis["learning_profile"]
    profile_key = profile["key"] if profile else None
    topics_by_id = {topic["topic_id"]: topic for topic in analysis["topics"]}

    risk = _risk_context(student["id"])
    base = {
        "student_id": student["id"],
        "name": student["name"],
        "roll_no": student["roll_no"],
        "has_data": analysis["has_data"],
        "message": None,
        "weak_subjects": [item["subject"] for item in weak_subjects],
        "weak_subject_details": weak_subjects,
        "strong_subjects": analysis["strong_subjects"],
        "weak_topics": weak_topics,
        "learning_profile": profile,
        "risk": risk,
        "intervention": _build_intervention(risk, weak_topics),
        "recommendations": [],
        "recommended_topics": [],
        "resources": [],
        "practice_questions": [],
        "learning_path": [],
        "study_plan": [],
        "severity_actions": [],
    }
    if not analysis["has_data"]:
        base["message"] = "No topic-level scores have been recorded for this student yet."
        return base
    if not weak_topics:
        base["message"] = "No weak topics detected. Keep up the current performance."
        return base

    conn = get_connection()
    cursor = conn.cursor()
    try:
        resources, questions = _load_topic_assets(
            cursor, [topic["topic_id"] for topic in weak_topics]
        )
        sequences = _load_subject_sequences(
            cursor, [item["subject_code"] for item in weak_subjects]
        )
    finally:
        conn.close()

    for topic in weak_topics:
        topic_id = topic["topic_id"]
        base["recommended_topics"].append(
            {
                "priority": topic["priority"],
                "topic_id": topic_id,
                "topic": topic["topic"],
                "subject": topic["subject"],
                "severity": topic["severity"],
                "score": topic["score"],
                "focus": topic["focus"],
                "text": _topic_recommendation_text(topic),
            }
        )
        for resource in resources.get(topic_id, []):
            base["resources"].append(
                {**resource, "topic": topic["topic"], "subject": topic["subject"], "severity": topic["severity"]}
            )
        base["practice_questions"].append(
            {
                "topic": topic["topic"],
                "subject": topic["subject"],
                "severity": topic["severity"],
                "target_count": PLAN_RULES[topic["severity"]]["practice"],
                "questions": _order_questions(questions.get(topic_id, []), topic["severity"]),
            }
        )

    for weak_subject in weak_subjects:
        path = _build_learning_path(weak_subject, sequences.get(weak_subject["subject_code"], []), topics_by_id)
        if path:
            base["learning_path"].append(path)
        base["study_plan"].append(_build_study_plan(weak_subject, profile_key))

    severities = sorted({topic["severity"] for topic in weak_topics}, key=SEVERITY_ORDER.get)
    base["severity_actions"] = [
        {"severity": severity, "actions": SEVERITY_ACTIONS[severity]} for severity in severities
    ]
    base["recommendations"] = _recommendation_lines(base, resources)
    return base


def _recommendation_lines(plan: dict, resources: dict[int, list[dict]]) -> list[str]:
    lines = []
    if plan["intervention"]:
        lines.append(plan["intervention"]["message"])
    for item in plan["recommended_topics"][:MAX_TOPIC_RECOMMENDATIONS]:
        focus = f": {item['focus']}" if item["focus"] else ""
        lines.append(f"Study {item['topic']}{focus}")
        video = next(
            (res for res in resources.get(item["topic_id"], []) if "video" == res["type"]), None
        )
        if video:
            lines.append(f"Watch: {video['title']}")
        target = PLAN_RULES[item["severity"]]["practice"]
        lines.append(f"Practice {target} questions on {item['topic']}")
    for path in plan["learning_path"]:
        lines.append(
            f"Learning path ({path['subject']}): "
            + " → ".join(step["topic"] for step in path["steps"])
        )
    for study in plan["study_plan"]:
        lines.append(f"Study plan: {study['summary']}")
    return lines


def _persist_recommendations(cursor, student_id: int, analysis: dict) -> None:
    """Upsert weak-topic rows; keep the first score as baseline; resolve fixed topics."""
    weak_ids = set()
    for topic in analysis["weak_topics"]:
        weak_ids.add(topic["topic_id"])
        cursor.execute(
            """
            INSERT INTO learning_recommendations
                (student_id, topic_id, recommendation_text, priority, severity,
                 baseline_score, latest_score, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
            ON CONFLICT(student_id, topic_id) DO UPDATE SET
                recommendation_text = excluded.recommendation_text,
                priority = excluded.priority,
                severity = excluded.severity,
                latest_score = excluded.latest_score,
                status = 'active',
                updated_at = CURRENT_TIMESTAMP
            """,
            (
                student_id,
                topic["topic_id"],
                _topic_recommendation_text(topic),
                topic["priority"],
                topic["severity"],
                topic["score"],
                topic["score"],
            ),
        )

    score_by_topic = {topic["topic_id"]: topic["score"] for topic in analysis["topics"]}
    cursor.execute(
        "SELECT topic_id FROM learning_recommendations WHERE student_id = ?", (student_id,)
    )
    for row in cursor.fetchall():
        topic_id = row["topic_id"]
        if topic_id in weak_ids or topic_id not in score_by_topic:
            continue
        cursor.execute(
            """
            UPDATE learning_recommendations
            SET status = 'resolved', latest_score = ?, updated_at = CURRENT_TIMESTAMP
            WHERE student_id = ? AND topic_id = ?
            """,
            (score_by_topic[topic_id], student_id, topic_id),
        )


def _progress_status(item_status: str, change: float | None) -> str:
    if "resolved" == item_status:
        return "Resolved"
    if change is None or 0 == change:
        return "No change"
    return "Improving" if change > 0 else "Declining"


def _load_progress(cursor, student_id: int) -> dict:
    cursor.execute(
        """
        SELECT r.severity, r.baseline_score, r.latest_score, r.status,
               r.created_at, r.updated_at, t.topic_name, s.subject_name
        FROM learning_recommendations r
        JOIN topics t ON t.id = r.topic_id
        JOIN subjects s ON s.id = t.subject_id
        WHERE r.student_id = ?
        ORDER BY CASE r.status WHEN 'active' THEN 0 ELSE 1 END, r.priority
        """,
        (student_id,),
    )
    items = []
    for row in cursor.fetchall():
        baseline, latest = row["baseline_score"], row["latest_score"]
        change = round(latest - baseline, 1) if baseline is not None and latest is not None else None
        items.append(
            {
                "topic": row["topic_name"],
                "subject": row["subject_name"],
                "severity": row["severity"],
                "baseline_score": baseline,
                "latest_score": latest,
                "change": change,
                "status": _progress_status(row["status"], change),
                "tracked_since": row["created_at"],
                "updated_at": row["updated_at"],
            }
        )
    changes = [item["change"] for item in items if item["change"] is not None]
    return {
        "tracked_count": len(items),
        "resolved_count": sum(1 for item in items if "Resolved" == item["status"]),
        "improving_count": sum(1 for item in items if item["status"] in ("Improving", "Resolved")),
        "average_change": round(mean(changes), 1) if changes else None,
        "tracked_since": min((item["tracked_since"] for item in items), default=None),
        "items": items,
    }


def _summary_view(plan: dict) -> dict:
    keys = (
        "student_id", "name", "roll_no", "has_data", "message", "weak_subjects",
        "weak_subject_details", "strong_subjects", "weak_topics", "recommendations",
        "learning_profile", "risk", "intervention",
    )
    return {key: plan[key] for key in keys}


def build_learning_summary(student_id: int) -> dict | None:
    """Weak areas and recommendation lines for one student (GET /student/:id)."""
    analysis = analyze_student(student_id)
    if analysis is None:
        return None
    return _summary_view(_compose_plan(analysis))


def build_weak_topics(student_id: int) -> dict | None:
    """Ranked weak topics only (GET /weak-topics/:id)."""
    analysis = analyze_student(student_id)
    if analysis is None:
        return None
    return {
        "student_id": student_id,
        "has_data": analysis["has_data"],
        "weak_topics": analysis["weak_topics"],
    }


def build_full_recommendations(student_id: int) -> dict | None:
    """
    Full learning plan with progress (GET /recommendations/:id).

    The first time a student with weak topics opens their plan, the baseline is
    stored so the progress tracker has something to compare against later.
    """
    analysis = analyze_student(student_id)
    if analysis is None:
        return None
    plan = _compose_plan(analysis)

    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            "SELECT COUNT(*) AS total FROM learning_recommendations WHERE student_id = ?",
            (student_id,),
        )
        if 0 == cursor.fetchone()["total"] and analysis["weak_topics"]:
            _persist_recommendations(cursor, student_id, analysis)
            conn.commit()
        plan["progress"] = _load_progress(cursor, student_id)
    finally:
        conn.close()
    return plan


def authorize_analysis(actor_id: int, college_id: int, student_id: int) -> None:
    """
    Check that a faculty mentor or college admin may analyze this student.

    Raises ValueError with one of: not_authorized, student_not_found,
    college_mismatch, not_your_mentee.
    """
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT id, role, college_id FROM users WHERE id = ?", (actor_id,))
        actor = cursor.fetchone()
        if (
            actor is None
            or actor["role"] not in ("faculty", "college_admin")
            or actor["college_id"] != college_id
        ):
            raise ValueError("not_authorized")
        cursor.execute(
            "SELECT id, college_id, mentor_id FROM users WHERE id = ? AND role = 'student'",
            (student_id,),
        )
        student = cursor.fetchone()
        if student is None:
            raise ValueError("student_not_found")
        if student["college_id"] != college_id:
            raise ValueError("college_mismatch")
        if "faculty" == actor["role"] and student["mentor_id"] != actor_id:
            raise ValueError("not_your_mentee")
    finally:
        conn.close()


def run_analysis(student_id: int, *, actor_id: int, college_id: int) -> dict | None:
    """Re-run detection, update tracked recommendations and return the full plan."""
    authorize_analysis(actor_id, college_id, student_id)
    analysis = analyze_student(student_id)
    if analysis is None:
        return None

    conn = get_connection()
    cursor = conn.cursor()
    try:
        _persist_recommendations(cursor, student_id, analysis)
        conn.commit()
    finally:
        conn.close()

    plan = build_full_recommendations(student_id)
    if plan is not None:
        plan["analyzed"] = True
    return plan


def _dashboard_student_ids(cursor, college_id: int, mentor_id: int | None) -> list[int]:
    if mentor_id is None:
        cursor.execute(
            "SELECT id FROM users WHERE role = 'student' AND college_id = ? ORDER BY name",
            (college_id,),
        )
    else:
        cursor.execute(
            """
            SELECT id FROM users
            WHERE role = 'student' AND college_id = ? AND mentor_id = ?
            ORDER BY name
            """,
            (college_id, mentor_id),
        )
    return [row["id"] for row in cursor.fetchall()]


def learning_dashboard(college_id: int, mentor_id: int | None = None) -> dict:
    """Per-student weak-area summary for a college (or one mentor's mentees)."""
    conn = get_connection()
    cursor = conn.cursor()
    try:
        student_ids = _dashboard_student_ids(cursor, college_id, mentor_id)
    finally:
        conn.close()

    students = []
    for student_id in student_ids:
        analysis = analyze_student(student_id)
        if analysis is None:
            continue
        student = analysis["student"]
        weak_topics = analysis["weak_topics"]
        weak_subjects = analysis["weak_subjects"]
        risk = _risk_context(student_id)
        top_topic = weak_topics[0] if weak_topics else None
        students.append(
            {
                "student_id": student_id,
                "name": student["name"],
                "roll_no": student["roll_no"],
                "has_data": analysis["has_data"],
                "weak_subject_count": len(weak_subjects),
                "weak_topic_count": len(weak_topics),
                "top_weak_subject": weak_subjects[0]["subject"] if weak_subjects else None,
                "top_weak_topic": top_topic["topic"] if top_topic else None,
                "top_severity": top_topic["severity"] if top_topic else None,
                "risk_level": risk["risk_level"] if risk else None,
                "risk_score": risk["risk_score"] if risk else None,
                "at_risk": bool(risk and risk["at_risk"]),
            }
        )

    students.sort(
        key=lambda item: (
            0 if item["at_risk"] and item["weak_topic_count"] else 1,
            SEVERITY_ORDER.get(item["top_severity"], 9),
            -item["weak_topic_count"],
        )
    )
    return {
        "summary": {
            "total_students": len(students),
            "with_data": sum(1 for item in students if item["has_data"]),
            "with_weak_topics": sum(1 for item in students if item["weak_topic_count"]),
            "critical": sum(1 for item in students if "Critical" == item["top_severity"]),
            "at_risk_with_weak_topics": sum(
                1 for item in students if item["at_risk"] and item["weak_topic_count"]
            ),
        },
        "students": students,
    }
