from app.database import get_connection

SEED_COLLEGES = [
    ("Amity Institute of Technology", "COLLEGEA"),
    ("Delhi Technological Institute", "COLLEGEB"),
]


def seed_college_a():
    conn = get_connection()
    cursor = conn.cursor()

    for college_name, college_code in SEED_COLLEGES:
        cursor.execute(
            """
            SELECT college_id FROM colleges WHERE UPPER(college_code) = ?
            """,
            (college_code.upper(),),
        )
        if cursor.fetchone():
            continue

        cursor.execute(
            """
            INSERT INTO colleges (college_name, college_code, status)
            VALUES (?, ?, 'active')
            """,
            (college_name, college_code.upper()),
        )

    conn.commit()
    conn.close()
