from werkzeug.security import generate_password_hash

from app.database import get_connection
from app.services.faculty_profile import encode_string_list

EXTRA_COLLEGES_DATA = [
    {
        "college_code": "COLLEGEA",
        "admin": None,  # Already seeded as admin@college.edu
        "faculty": [
            {
                "name": "Prof. Rajesh Verma",
                "email": "rajesh.verma@college.edu",
                "password": "Faculty@123",
                "phone": "+91 98101 20002",
                "employee_id": "AIT-FAC-002",
                "department": "eng-cse",
                "designation": "associate-professor",
                "subjects": ["algorithms", "operating-systems", "computer-networks"],
                "classrooms": ["cse-3b", "lab-os"],
                "date_of_joining": "2021-08-15",
            },
            {
                "name": "Dr. Kavita Sharma",
                "email": "kavita.sharma@college.edu",
                "password": "Faculty@123",
                "phone": "+91 98101 20003",
                "employee_id": "AIT-FAC-003",
                "department": "eng-cse",
                "designation": "professor",
                "subjects": ["machine-learning", "dbms", "software-engineering"],
                "classrooms": ["cse-4a", "lab-ai"],
                "date_of_joining": "2019-07-10",
            },
        ],
        "students": [
            {
                "name": "Aarav Patel",
                "email": "aarav.patel@college.edu",
                "password": "Student@123",
                "roll_no": "AIT-2024-101",
                "phone": "+91 98111 30101",
                "department": "eng-cse",
                "programme": "btech-cse",
                "current_semester": "4",
                "section_batch": "cse-4a",
                "date_of_joining": "2024-08-01",
                "subjects": ["programming", "dbms", "algorithms"],
                "mentor_email": "faculty@college.edu",
                "metrics": (88.0, 86.0, 14.0, 90.0, 84.0),
            },
            {
                "name": "Diya Nair",
                "email": "diya.nair@college.edu",
                "password": "Student@123",
                "roll_no": "AIT-2024-102",
                "phone": "+91 98111 30102",
                "department": "eng-cse",
                "programme": "btech-cse",
                "current_semester": "4",
                "section_batch": "cse-4a",
                "date_of_joining": "2024-08-01",
                "subjects": ["algorithms", "operating-systems", "computer-networks"],
                "mentor_email": "rajesh.verma@college.edu",
                "metrics": (72.0, 68.0, 8.5, 74.0, 66.0),
            },
            {
                "name": "Kabir Malhotra",
                "email": "kabir.malhotra@college.edu",
                "password": "Student@123",
                "roll_no": "AIT-2024-103",
                "phone": "+91 98111 30103",
                "department": "eng-cse",
                "programme": "btech-cse",
                "current_semester": "4",
                "section_batch": "cse-3b",
                "date_of_joining": "2024-08-01",
                "subjects": ["algorithms", "operating-systems", "computer-networks"],
                "mentor_email": "rajesh.verma@college.edu",
                "metrics": (56.0, 48.0, 4.0, 52.0, 45.0),
            },
            {
                "name": "Meera Kulkarni",
                "email": "meera.kulkarni@college.edu",
                "password": "Student@123",
                "roll_no": "AIT-2024-104",
                "phone": "+91 98111 30104",
                "department": "eng-cse",
                "programme": "btech-cse",
                "current_semester": "6",
                "section_batch": "cse-4a",
                "date_of_joining": "2023-08-01",
                "subjects": ["machine-learning", "dbms", "software-engineering"],
                "mentor_email": "kavita.sharma@college.edu",
                "metrics": (92.0, 91.0, 16.0, 95.0, 89.0),
            },
            {
                "name": "Siddharth Rao",
                "email": "siddharth.rao@college.edu",
                "password": "Student@123",
                "roll_no": "AIT-2024-105",
                "phone": "+91 98111 30105",
                "department": "eng-cse",
                "programme": "btech-cse",
                "current_semester": "6",
                "section_batch": "cse-4a",
                "date_of_joining": "2023-08-01",
                "subjects": ["machine-learning", "dbms", "software-engineering"],
                "mentor_email": "kavita.sharma@college.edu",
                "metrics": (64.0, 58.0, 6.0, 62.0, 55.0),
            },
        ],
    },
    {
        "college_code": "COLLEGEB",
        "admin": {
            "name": "Dr. Sanjay Deshmukh",
            "email": "admin@dti.edu",
            "password": "Admin@123",
        },
        "faculty": [
            {
                "name": "Dr. Anjali Menon",
                "email": "anjali.menon@dti.edu",
                "password": "Faculty@123",
                "phone": "+91 98202 40001",
                "employee_id": "DTI-FAC-001",
                "department": "eng-cse",
                "designation": "professor",
                "subjects": ["programming", "dbms", "algorithms"],
                "classrooms": ["cse-3a", "lab-programming"],
                "date_of_joining": "2020-07-01",
            },
            {
                "name": "Prof. Vikramaditya Joshi",
                "email": "vikram.joshi@dti.edu",
                "password": "Faculty@123",
                "phone": "+91 98202 40002",
                "employee_id": "DTI-FAC-002",
                "department": "eng-cse",
                "designation": "associate-professor",
                "subjects": ["computer-networks", "operating-systems", "cyber-security"],
                "classrooms": ["cse-3b", "lab-networks"],
                "date_of_joining": "2022-01-12",
            },
            {
                "name": "Dr. Pooja Bhatia",
                "email": "pooja.bhatia@dti.edu",
                "password": "Faculty@123",
                "phone": "+91 98202 40003",
                "employee_id": "DTI-FAC-003",
                "department": "eng-cse",
                "designation": "assistant-professor",
                "subjects": ["machine-learning", "data-science", "dbms"],
                "classrooms": ["cse-4a", "lab-ai"],
                "date_of_joining": "2023-08-01",
            },
        ],
        "students": [
            {
                "name": "Rohan Chatterjee",
                "email": "rohan.chatterjee@dti.edu",
                "password": "Student@123",
                "roll_no": "DTI-2024-201",
                "phone": "+91 98212 50201",
                "department": "eng-cse",
                "programme": "btech-cse",
                "current_semester": "4",
                "section_batch": "cse-3a",
                "date_of_joining": "2024-08-01",
                "subjects": ["programming", "dbms", "algorithms"],
                "mentor_email": "anjali.menon@dti.edu",
                "metrics": (90.0, 88.0, 15.0, 92.0, 86.0),
            },
            {
                "name": "Ishita Banerjee",
                "email": "ishita.banerjee@dti.edu",
                "password": "Student@123",
                "roll_no": "DTI-2024-202",
                "phone": "+91 98212 50202",
                "department": "eng-cse",
                "programme": "btech-cse",
                "current_semester": "4",
                "section_batch": "cse-3a",
                "date_of_joining": "2024-08-01",
                "subjects": ["programming", "dbms", "algorithms"],
                "mentor_email": "anjali.menon@dti.edu",
                "metrics": (58.0, 50.0, 4.5, 55.0, 49.0),
            },
            {
                "name": "Nikhil Agarwal",
                "email": "nikhil.agarwal@dti.edu",
                "password": "Student@123",
                "roll_no": "DTI-2024-203",
                "phone": "+91 98212 50203",
                "department": "eng-cse",
                "programme": "btech-cse",
                "current_semester": "4",
                "section_batch": "cse-3b",
                "date_of_joining": "2024-08-01",
                "subjects": ["computer-networks", "operating-systems", "cyber-security"],
                "mentor_email": "vikram.joshi@dti.edu",
                "metrics": (76.0, 74.0, 9.5, 78.0, 72.0),
            },
            {
                "name": "Shreya Iyer",
                "email": "shreya.iyer@dti.edu",
                "password": "Student@123",
                "roll_no": "DTI-2024-204",
                "phone": "+91 98212 50204",
                "department": "eng-cse",
                "programme": "btech-cse",
                "current_semester": "4",
                "section_batch": "cse-3b",
                "date_of_joining": "2024-08-01",
                "subjects": ["computer-networks", "operating-systems", "cyber-security"],
                "mentor_email": "vikram.joshi@dti.edu",
                "metrics": (84.0, 82.0, 12.5, 86.0, 80.0),
            },
            {
                "name": "Pranav Kapoor",
                "email": "pranav.kapoor@dti.edu",
                "password": "Student@123",
                "roll_no": "DTI-2024-205",
                "phone": "+91 98212 50205",
                "department": "eng-cse",
                "programme": "btech-cse",
                "current_semester": "6",
                "section_batch": "cse-4a",
                "date_of_joining": "2023-08-01",
                "subjects": ["machine-learning", "data-science", "dbms"],
                "mentor_email": "pooja.bhatia@dti.edu",
                "metrics": (62.0, 56.0, 5.5, 60.0, 54.0),
            },
            {
                "name": "Tanya Saxena",
                "email": "tanya.saxena@dti.edu",
                "password": "Student@123",
                "roll_no": "DTI-2024-206",
                "phone": "+91 98212 50206",
                "department": "eng-cse",
                "programme": "btech-cse",
                "current_semester": "6",
                "section_batch": "cse-4a",
                "date_of_joining": "2023-08-01",
                "subjects": ["machine-learning", "data-science", "dbms"],
                "mentor_email": "pooja.bhatia@dti.edu",
                "metrics": (94.0, 92.0, 17.0, 96.0, 91.0),
            },
        ],
    },
]


def seed_multi_college_data():
    conn = get_connection()
    cursor = conn.cursor()

    for block in EXTRA_COLLEGES_DATA:
        cursor.execute(
            "SELECT college_id FROM colleges WHERE UPPER(college_code) = ?",
            (block["college_code"].upper(),),
        )
        row = cursor.fetchone()
        if not row:
            continue
        college_id = row["college_id"]

        # 1. Seed College Admin if specified
        admin = block.get("admin")
        if admin:
            cursor.execute(
                "SELECT id FROM users WHERE LOWER(email) = ?",
                (admin["email"].lower(),),
            )
            if cursor.fetchone() is None:
                cursor.execute(
                    """
                    INSERT INTO users (name, email, password_hash, role, college_id, status)
                    VALUES (?, ?, ?, 'college_admin', ?, 'active')
                    """,
                    (
                        admin["name"],
                        admin["email"].lower(),
                        generate_password_hash(admin["password"]),
                        college_id,
                    ),
                )

        # 2. Seed Faculty
        for fac in block["faculty"]:
            cursor.execute(
                "SELECT id FROM users WHERE LOWER(email) = ?",
                (fac["email"].lower(),),
            )
            if cursor.fetchone() is None:
                cursor.execute(
                    """
                    INSERT INTO users (
                        name, email, password_hash, role, college_id, status,
                        phone, employee_id, department, designation,
                        subjects, classrooms, date_of_joining
                    )
                    VALUES (?, ?, ?, 'faculty', ?, 'active', ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        fac["name"],
                        fac["email"].lower(),
                        generate_password_hash(fac["password"]),
                        college_id,
                        fac.get("phone"),
                        fac.get("employee_id"),
                        fac.get("department"),
                        fac.get("designation"),
                        encode_string_list(fac.get("subjects")),
                        encode_string_list(fac.get("classrooms")),
                        fac.get("date_of_joining"),
                    ),
                )

        # 3. Seed Students with assigned faculty mentors + academic metrics
        for stu in block["students"]:
            cursor.execute(
                "SELECT id FROM users WHERE LOWER(email) = ? AND role = 'faculty'",
                (stu["mentor_email"].lower(),),
            )
            mentor_row = cursor.fetchone()
            mentor_id = mentor_row["id"] if mentor_row else None

            cursor.execute(
                "SELECT id FROM users WHERE LOWER(email) = ?",
                (stu["email"].lower(),),
            )
            existing = cursor.fetchone()
            if existing is None:
                cursor.execute(
                    """
                    INSERT INTO users (
                        name, email, roll_no, password_hash, role, college_id, status,
                        phone, department, date_of_joining, programme,
                        current_semester, section_batch, subjects, mentor_id
                    )
                    VALUES (?, ?, ?, ?, 'student', ?, 'active', ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        stu["name"],
                        stu["email"].lower(),
                        stu.get("roll_no"),
                        generate_password_hash(stu["password"]),
                        college_id,
                        stu.get("phone"),
                        stu.get("department"),
                        stu.get("date_of_joining"),
                        stu.get("programme"),
                        stu.get("current_semester"),
                        stu.get("section_batch"),
                        encode_string_list(stu.get("subjects")),
                        mentor_id,
                    ),
                )
                student_id = cursor.lastrowid
            else:
                student_id = existing["id"]

            # Seed academic metrics if not present
            cursor.execute(
                "SELECT student_id FROM student_academic_metrics WHERE student_id = ?",
                (student_id,),
            )
            if cursor.fetchone() is None and stu.get("metrics"):
                att_pct, avg_marks, _study_hrs, assign_rate, _quiz_avg = stu["metrics"]
                total_classes = 50
                attended_classes = max(0, min(total_classes, int(round(total_classes * att_pct / 100.0))))
                assignment_delay_count = 0 if assign_rate >= 85 else (2 if assign_rate >= 70 else 5)
                marks_trend = 3.5 if avg_marks >= 80 else (-1.5 if avg_marks >= 65 else -5.0)
                past_failures = 0 if avg_marks >= 70 else (1 if avg_marks >= 55 else 2)
                previous_term_avg_marks = round(max(0.0, min(100.0, avg_marks - marks_trend)), 1)
                cursor.execute(
                    """
                    INSERT INTO student_academic_metrics (
                        student_id, total_classes, attended_classes, avg_marks,
                        assignment_delay_count, marks_trend, past_failures,
                        recorded_by, previous_term_avg_marks
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        student_id,
                        total_classes,
                        attended_classes,
                        avg_marks,
                        assignment_delay_count,
                        marks_trend,
                        past_failures,
                        mentor_id,
                        previous_term_avg_marks,
                    ),
                )

    conn.commit()
    conn.close()
