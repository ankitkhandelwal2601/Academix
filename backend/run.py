from flask import Flask, jsonify
from flask_cors import CORS

from app.database import init_db
from app.routes.auth_routes import auth_bp
from app.routes.college_admin_routes import college_admin_bp
from app.routes.faculty_routes import faculty_bp
from app.routes.learning_routes import learning_bp
from app.routes.risk_routes import risk_bp
from app.routes.student_routes import student_bp
from app.routes.super_admin_routes import super_admin_bp
from scripts.seed_college import seed_college_a
from scripts.seed_demo_users import seed_demo_users
from scripts.seed_multi_college import seed_multi_college_data
from scripts.seed_learning_data import seed_learning_data

app = Flask(__name__)
CORS(app)

app.register_blueprint(auth_bp)
app.register_blueprint(college_admin_bp)
app.register_blueprint(faculty_bp)
app.register_blueprint(learning_bp)
app.register_blueprint(risk_bp)
app.register_blueprint(student_bp)
app.register_blueprint(super_admin_bp)


@app.route("/api/health")
def health():
    from app.database import get_connection

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT college_code, college_name, status
        FROM colleges
        WHERE status = 'active'
        ORDER BY college_id
        """
    )
    colleges = [dict(row) for row in cursor.fetchall()]
    conn.close()

    return jsonify({
        "status": "ok",
        "message": "backend is running",
        "active_college_codes": [row["college_code"] for row in colleges],
        "colleges": colleges,
    })


def _bootstrap_risk_model():
    from app.services.ml_risk_predictor import reload_model
    from scripts.train_risk_model import ensure_risk_model_trained

    try:
        ensure_risk_model_trained()
        reload_model()
    except Exception as exc:  # noqa: BLE001 — startup should not block demo server
        print(f"[risk] Model bootstrap skipped: {exc}")


def _bootstrap_learning_model():
    from app.services.ml_learning_model import reload_model
    from scripts.train_learning_model import ensure_learning_model_trained

    try:
        ensure_learning_model_trained()
        reload_model()
    except Exception as exc:  # noqa: BLE001 — startup should not block demo server
        print(f"[learning] Model bootstrap skipped: {exc}")


def initialize_app():
    """Create tables, seed demo data, and load ML models. Safe to run repeatedly.

    Runs on import so that both `python run.py` and `gunicorn run:app`
    (used on Render) get the database and models ready.
    """
    init_db()
    seed_college_a()
    seed_demo_users()
    seed_multi_college_data()
    seed_learning_data()
    _bootstrap_risk_model()
    _bootstrap_learning_model()


initialize_app()


if __name__ == "__main__":
    app.run(debug=True, port=5000)