from werkzeug.security import generate_password_hash

from app.database import get_connection
from app.services.faculty_profile import encode_string_list

DEMO_FACULTY_EMAIL = "faculty@college.edu"

PENDING_SIGNUP_DEMO_PASSWORD = "Pending@123"

PENDING_SIGNUP_FACULTY = [
    {"name": "Aisha Kapoor", "email": "signup-pending-faculty-01@college.edu"},
    {"name": "Rohan Mehta", "email": "signup-pending-faculty-02@college.edu"},
    {"name": "Priya Nair", "email": "signup-pending-faculty-03@college.edu"},
    {"name": "Vikram Singh", "email": "signup-pending-faculty-04@college.edu"},
    {"name": "Neha Desai", "email": "signup-pending-faculty-05@college.edu"},
    {"name": "Arjun Pillai", "email": "signup-pending-faculty-06@college.edu"},
    {"name": "Meera Iyer", "email": "signup-pending-faculty-07@college.edu"},
]

PENDING_SIGNUP_STUDENTS = [
    {
        "name": "Karan Joshi",
        "email": "signup-pending-student-01@college.edu",
        "roll_no": "PEND-2024-001",
    },
    {
        "name": "Sneha Reddy",
        "email": "signup-pending-student-02@college.edu",
        "roll_no": "PEND-2024-002",
    },
    {
        "name": "Aditya Verma",
        "email": "signup-pending-student-03@college.edu",
        "roll_no": "PEND-2024-003",
    },
    {
        "name": "Isha Gupta",
        "email": "signup-pending-student-04@college.edu",
        "roll_no": "PEND-2024-004",
    },
    {
        "name": "Rahul Bose",
        "email": "signup-pending-student-05@college.edu",
        "roll_no": "PEND-2024-005",
    },
    {
        "name": "Tanvi Shah",
        "email": "signup-pending-student-06@college.edu",
        "roll_no": "PEND-2024-006",
    },
    {
        "name": "Dev Malhotra",
        "email": "signup-pending-student-07@college.edu",
        "roll_no": "PEND-2024-007",
    },
    {
        "name": "Ananya Krishnan",
        "email": "signup-pending-student-08@college.edu",
        "roll_no": "PEND-2024-008",
    },
]

DEMO_FACULTY_PROFILE = {
    "name": "Dr. Jane Demo",
    "email": DEMO_FACULTY_EMAIL,
    "password": "Faculty@123",
    "role": "faculty",
    "status": "active",
    "phone": "+1 555-010-2001",
    "employee_id": "FAC-DEMO-001",
    "department": "eng-cse",
    "designation": "assistant-professor",
    "subjects": ["programming", "dbms", "algorithms"],
    "classrooms": ["cse-3a", "lab-programming"],
    "date_of_joining": "2023-07-01",
}


def seed_demo_users():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT college_id FROM colleges WHERE UPPER(college_code) = 'COLLEGEA'
        """
    )
    college_row = cursor.fetchone()
    college_id = college_row["college_id"] if college_row else None

    demo_users = [
        {
            "name": "Demo Super Admin",
            "email": "superadmin@vendor.com",
            "password": "Super@123",
            "role": "super_admin",
            "college_id": None,
            "status": "active",
        },
        {
            "name": "Demo College Admin",
            "email": "admin@college.edu",
            "password": "Admin@123",
            "role": "college_admin",
            "college_id": college_id,
            "status": "active",
        },
        {
            **DEMO_FACULTY_PROFILE,
            "college_id": college_id,
        },
        {
            "name": "Demo Student",
            "email": "student@college.edu",
            "password": "Student@123",
            "role": "student",
            "college_id": college_id,
            "status": "active",
            "roll_no": "DEMO-ROLL-001",
            "phone": "+1 555-010-3001",
            "department": "eng-cse",
            "date_of_joining": "2024-08-01",
            "programme": "mca",
            "current_semester": "sem-5",
            "section_batch": "mca-3a",
            "subjects": ["programming", "dbms", "mathematics"],
            "mentor_id": None,
        },
    ]

    for user in demo_users:
        email = user["email"].lower()
        cursor.execute("SELECT id FROM users WHERE email = ?", (email,))
        existing = cursor.fetchone()
        if existing:
            if user["role"] == "faculty":
                _refresh_demo_faculty_profile(cursor, existing["id"], user)
            elif user["role"] == "student":
                _resolve_demo_student_mentor(cursor, user)
                _refresh_demo_student_profile(cursor, existing["id"], user)
            continue

        if user["college_id"] is None and user["role"] != "super_admin":
            continue

        if user["role"] == "faculty":
            _insert_faculty_user(cursor, user)
            continue

        if user["role"] == "student":
            _resolve_demo_student_mentor(cursor, user)
            _insert_student_user(cursor, user)
            continue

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
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user["name"],
                email,
                user.get("roll_no"),
                generate_password_hash(user["password"]),
                user["role"],
                user["college_id"],
                user["status"],
            ),
        )

    if college_id is not None:
        _seed_pending_self_signups(cursor, college_id)
        _seed_demo_academic_metrics(cursor, college_id)

    conn.commit()
    conn.close()


def _seed_demo_academic_metrics(cursor, college_id):
    cursor.execute(
        """
        SELECT id FROM users
        WHERE email = 'student@college.edu' AND role = 'student' AND college_id = ?
        """,
        (college_id,),
    )
    student = cursor.fetchone()
    if not student:
        return

    cursor.execute(
        """
        SELECT id FROM users WHERE email = ? AND role = 'faculty'
        """,
        (DEMO_FACULTY_EMAIL,),
    )
    faculty = cursor.fetchone()
    faculty_id = faculty["id"] if faculty else None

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
        VALUES (?, 40, 34, 72.0, 1, 4.0, 0, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(student_id) DO NOTHING
        """,
        (student["id"], faculty_id),
    )


def _seed_pending_self_signups(cursor, college_id):
    for entry in PENDING_SIGNUP_FACULTY:
        _upsert_pending_self_signup(
            cursor,
            college_id,
            entry["name"],
            entry["email"],
            "faculty",
            roll_no=None,
        )
    for entry in PENDING_SIGNUP_STUDENTS:
        _upsert_pending_self_signup(
            cursor,
            college_id,
            entry["name"],
            entry["email"],
            "student",
            roll_no=entry["roll_no"],
        )


def _upsert_pending_self_signup(cursor, college_id, name, email, role, roll_no):
    email = email.lower().strip()
    password_hash = generate_password_hash(PENDING_SIGNUP_DEMO_PASSWORD)
    cursor.execute("SELECT id, created_by FROM users WHERE email = ?", (email,))
    existing = cursor.fetchone()
    if existing:
        cursor.execute(
            """
            UPDATE users
            SET
                name = ?,
                roll_no = ?,
                password_hash = ?,
                role = ?,
                college_id = ?,
                status = 'pending',
                created_by = NULL
            WHERE id = ?
            """,
            (
                name,
                roll_no,
                password_hash,
                role,
                college_id,
                existing["id"],
            ),
        )
        return

    cursor.execute(
        """
        INSERT INTO users (
            name,
            email,
            roll_no,
            password_hash,
            role,
            college_id,
            status,
            created_by
        )
        VALUES (?, ?, ?, ?, ?, ?, 'pending', NULL)
        """,
        (
            name,
            email,
            roll_no,
            password_hash,
            role,
            college_id,
        ),
    )


def _insert_faculty_user(cursor, user):
    cursor.execute(
        """
        INSERT INTO users (
            name,
            email,
            password_hash,
            role,
            college_id,
            status,
            employee_id,
            department,
            date_of_joining,
            phone,
            designation,
            subjects,
            classrooms
        )
        VALUES (?, ?, ?, 'faculty', ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user["name"],
            user["email"].lower(),
            generate_password_hash(user["password"]),
            user["college_id"],
            user["status"],
            user.get("employee_id"),
            user.get("department"),
            user.get("date_of_joining"),
            user.get("phone"),
            user.get("designation"),
            encode_string_list(user.get("subjects")),
            encode_string_list(user.get("classrooms")),
        ),
    )


def _resolve_demo_student_mentor(cursor, user):
    if user.get("mentor_id"):
        return
    cursor.execute(
        """
        SELECT id FROM users
        WHERE email = ? AND role = 'faculty'
        """,
        (DEMO_FACULTY_EMAIL,),
    )
    mentor = cursor.fetchone()
    user["mentor_id"] = mentor["id"] if mentor else None


def _insert_student_user(cursor, user):
    cursor.execute(
        """
        INSERT INTO users (
            name,
            email,
            roll_no,
            password_hash,
            role,
            college_id,
            status,
            phone,
            department,
            date_of_joining,
            programme,
            current_semester,
            section_batch,
            subjects,
            mentor_id
        )
        VALUES (?, ?, ?, ?, 'student', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user["name"],
            user["email"].lower(),
            user.get("roll_no"),
            generate_password_hash(user["password"]),
            user["college_id"],
            user["status"],
            user.get("phone"),
            user.get("department"),
            user.get("date_of_joining"),
            user.get("programme"),
            user.get("current_semester"),
            user.get("section_batch"),
            encode_string_list(user.get("subjects")),
            user.get("mentor_id"),
        ),
    )


def _refresh_demo_student_profile(cursor, user_id, user):
    cursor.execute(
        """
        UPDATE users
        SET
            name = ?,
            roll_no = ?,
            phone = ?,
            department = ?,
            date_of_joining = ?,
            programme = ?,
            current_semester = ?,
            section_batch = ?,
            subjects = ?,
            mentor_id = ?,
            password_hash = ?
        WHERE id = ?
        """,
        (
            user["name"],
            user.get("roll_no"),
            user.get("phone"),
            user.get("department"),
            user.get("date_of_joining"),
            user.get("programme"),
            user.get("current_semester"),
            user.get("section_batch"),
            encode_string_list(user.get("subjects")),
            user.get("mentor_id"),
            generate_password_hash(user["password"]),
            user_id,
        ),
    )


def _refresh_demo_faculty_profile(cursor, user_id, user):
    cursor.execute(
        """
        UPDATE users
        SET
            name = ?,
            employee_id = ?,
            department = ?,
            date_of_joining = ?,
            phone = ?,
            designation = ?,
            subjects = ?,
            classrooms = ?,
            password_hash = ?
        WHERE id = ?
        """,
        (
            user["name"],
            user.get("employee_id"),
            user.get("department"),
            user.get("date_of_joining"),
            user.get("phone"),
            user.get("designation"),
            encode_string_list(user.get("subjects")),
            encode_string_list(user.get("classrooms")),
            generate_password_hash(user["password"]),
            user_id,
        ),
    )