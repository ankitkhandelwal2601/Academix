"""Verify faculty marks save updates student risk average marks (HTTP smoke test)."""

from __future__ import annotations

import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

BASE = "http://127.0.0.1:5000"


def _post(path, payload):
    request = urllib.request.Request(
        f"{BASE}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.loads(response.read().decode("utf-8"))


def _put(path, payload):
    request = urllib.request.Request(
        f"{BASE}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="PUT",
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.loads(response.read().decode("utf-8"))


def _get(path):
    with urllib.request.urlopen(f"{BASE}{path}", timeout=30) as response:
        return json.loads(response.read().decode("utf-8"))


def _wait_for_health(max_attempts=30):
    for _ in range(max_attempts):
        try:
            health = _get("/api/health")
            if health.get("status") == "ok":
                return True
        except (urllib.error.URLError, TimeoutError):
            time.sleep(1)
    return False


def main():
    if not _wait_for_health():
        print("FAIL: backend not reachable on port 5000")
        return 1

    faculty_login = _post(
        "/api/auth/login",
        {
            "email": "faculty@college.edu",
            "password": "Faculty@123",
            "role": "faculty",
        },
    )
    faculty = faculty_login.get("user") or {}
    faculty_id = faculty.get("id")
    college_id = faculty.get("college_id")
    if not faculty_id or not college_id:
        print("FAIL: faculty login", faculty_login)
        return 1

    student_login = _post(
        "/api/auth/login",
        {
            "email": "student@college.edu",
            "password": "Student@123",
            "role": "student",
        },
    )
    student = student_login.get("user") or {}
    student_id = student.get("id")
    if not student_id:
        print("FAIL: student login", student_login)
        return 1

    marks_body = {
        "faculty_id": faculty_id,
        "college_id": college_id,
        "subjects": [
            {
                "subject": "programming",
                "internal1": 0,
                "internal2": 3,
                "quiz": 2,
                "sem_exam": 50,
            },
            {
                "subject": "dbms",
                "internal1": 0,
                "internal2": 18,
                "quiz": 8,
                "sem_exam": 50,
            },
            {
                "subject": "mathematics",
                "internal1": 0,
                "internal2": 8,
                "quiz": 8,
                "sem_exam": 50,
            },
        ],
    }
    save_result = _put(
        f"/api/faculty/students/{student_id}/subject-marks",
        marks_body,
    )
    aggregate = save_result.get("aggregate_avg_marks")
    print("marks save aggregate_avg_marks:", aggregate)

    risk = _get(f"/api/risk/student/{student_id}")
    risk_row = risk.get("risk") or {}
    factors = risk_row.get("factors") or {}
    avg_marks = factors.get("avg_marks")
    print("student risk avg_marks:", avg_marks, "risk_score:", risk_row.get("risk_score"))

    if aggregate is None or avg_marks is None:
        print("FAIL: missing aggregate or risk factors")
        return 1
    if abs(float(avg_marks) - float(aggregate)) > 0.05:
        print("FAIL: risk avg_marks does not match saved aggregate")
        return 1

    print("OK: marks sync verified for demo student", student.get("roll_no"))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())