/** Demo payloads aligned with Module 1 documentation (until ML API is wired). */

export const DEMO_RISK_DASHBOARD = {
  high: 3,
  medium: 5,
  low: 12,
};

export const DEMO_STUDENT_RISK = {
  student_id: 2,
  name: "Rahul Sharma",
  risk_score: 78,
  risk_level: "High",
  factors: {
    attendance: "45%",
    avg_marks: 38,
    assignment_delays: 8,
    marks_trend: -12,
    past_failures: 2,
  },
  ai_actions: [
    "Alert faculty immediately",
    "Schedule counseling session",
    "Generate study plan for OS and DBMS",
    "Monitor weekly progress",
  ],
};

export const DEMO_ALL_STUDENTS_RISK = [
  {
    student_id: 1,
    name: "Priya Verma",
    roll_no: "COL-A-001",
    risk_score: 22,
    risk_level: "Low",
    factors: { attendance: "85%", avg_marks: 72, assignment_delays: 1 },
  },
  {
    student_id: 2,
    name: "Rahul Sharma",
    roll_no: "COL-A-002",
    risk_score: 78,
    risk_level: "High",
    factors: { attendance: "45%", avg_marks: 38, assignment_delays: 8 },
  },
  {
    student_id: 3,
    name: "Amit Kumar",
    roll_no: "COL-A-003",
    risk_score: 58,
    risk_level: "Medium",
    factors: { attendance: "60%", avg_marks: 55, assignment_delays: 4 },
  },
  {
    student_id: 4,
    name: "Sneha Patel",
    roll_no: "COL-A-004",
    risk_score: 18,
    risk_level: "Low",
    factors: { attendance: "90%", avg_marks: 80, assignment_delays: 0 },
  },
  {
    student_id: 5,
    name: "Karan Singh",
    roll_no: "COL-A-005",
    risk_score: 65,
    risk_level: "Medium",
    factors: { attendance: "68%", avg_marks: 52, assignment_delays: 5 },
  },
];