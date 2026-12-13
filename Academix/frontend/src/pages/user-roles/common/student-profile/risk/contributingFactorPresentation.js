export const FACTOR_IMPACT_COPY = {
  attendance: (value) =>
    `Attendance at ${value ?? "—"} is a primary Random Forest input; lower rates increase P(high risk).`,
  avg_marks: (value) =>
    `Average marks at ${value ?? "—"} are synced from Marks Management and strongly influence the model score.`,
  assignment_delays: (value) =>
    `Late assignment count (${value ?? "—"}) adds penalty signal when delays accumulate.`,
  marks_trend: (value) =>
    `Marks trend (${value ?? "—"}) compares current term performance against the previous term average.`,
  past_failures: (value) =>
    `Past failures (${value ?? "—"}) add historical risk weight in the Module 1 feature vector.`,
};

export const parseAttendancePercent = (attendance) => {
  if (attendance == null || attendance === "") {
    return null;
  }
  const numeric = Number(String(attendance).replace("%", "").trim());
  return Number.isNaN(numeric) ? null : numeric;
};

export const formatTrendDisplay = (trend) => {
  if (trend === undefined || trend === null || trend === "") {
    return "—";
  }
  const numeric = Number(trend);
  if (Number.isNaN(numeric)) {
    return String(trend);
  }
  if (numeric > 0) {
    return `+${numeric}`;
  }
  return String(numeric);
};

export const delaysStatus = (delays) => {
  const count = Number(delays);
  if (Number.isNaN(count) || count <= 1) {
    return { label: "Within normal range", tone: "success" };
  }
  if (count <= 3) {
    return { label: "Elevated delays", tone: "warning" };
  }
  return { label: "High delay count", tone: "error" };
};

export const trendStatus = (trend) => {
  const numeric = Number(trend);
  if (Number.isNaN(numeric) || numeric === 0) {
    return { label: "Stable trend", tone: "neutral" };
  }
  if (numeric > 0) {
    return { label: "Upward trajectory", tone: "success" };
  }
  return { label: "Declining trend", tone: "warning" };
};

export const failuresStatus = (failures) => {
  const count = Number(failures);
  if (Number.isNaN(count) || count === 0) {
    return { label: "Clear academic record", tone: "success" };
  }
  return { label: "Backlog on record", tone: "warning" };
};

export const riskTierLabel = (riskLevel) => {
  const level = String(riskLevel ?? "").toLowerCase();
  if (level === "high") {
    return { label: "Urgent tier", tone: "error" };
  }
  if (level === "medium") {
    return { label: "Watch tier", tone: "warning" };
  }
  return { label: "Routine tier", tone: "success" };
};

export const actionStatusBadge = (action, checked) => {
  const text = String(action).toLowerCase();
  if (text.includes("monitoring")) {
    return checked ? "Ongoing" : "Recommended";
  }
  if (text.includes("no immediate")) {
    return checked ? "Clear" : "Review";
  }
  if (text.includes("encourage")) {
    return checked ? "Done" : "Recommended";
  }
  if (text.includes("alert")) {
    return checked ? "Addressed" : "Urgent";
  }
  return checked ? "Done" : "Recommended";
};