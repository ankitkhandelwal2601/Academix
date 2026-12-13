import { RISK_LEVELS } from "./riskUtils";

const programmeLabel = (programme, labelByValue) => {
  if (!programme) {
    return "";
  }
  return labelByValue?.[programme] ?? programme;
};

export const buildStudentIdentityLine = ({
  rollNo,
  programme,
  programmeLabelByValue,
}) => {
  const parts = [rollNo, programmeLabel(programme, programmeLabelByValue)].filter(
    Boolean,
  );
  return parts.join(" · ");
};

export const buildInferenceLabel = (scoringMethod) => {
  if (scoringMethod === "random_forest_ml") {
    return "Flask ML inference · Random Forest (Module 1)";
  }
  return "Flask ML inference · heuristic fallback (Module 1)";
};

const formatTrendPhrase = (marksTrend) => {
  const trend = Number(marksTrend);
  if (Number.isNaN(trend) || trend === 0) {
    return "a stable marks trend";
  }
  if (trend > 0) {
    return `a positive marks trend (+${trend})`;
  }
  return `a negative marks trend (${trend})`;
};

const tierOutcomePhrase = (riskLevel) => {
  const level = String(riskLevel ?? "").trim();
  if (level === RISK_LEVELS.HIGH) {
    return "the High Risk tier with an elevated probability of academic difficulty";
  }
  if (level === RISK_LEVELS.MEDIUM) {
    return "the Medium Risk tier with a moderate probability of academic difficulty";
  }
  return "the Low Risk tier with minimal probability of academic difficulty";
};

export const buildRiskSummaryNarrative = ({ factors = {}, riskLevel }) => {
  const attendance = factors.attendance ?? "—";
  const avgMarks =
    factors.avg_marks !== undefined && factors.avg_marks !== null
      ? `${Number(factors.avg_marks)}%`
      : "—";
  const trendPhrase = formatTrendPhrase(factors.marks_trend);

  return (
    `Your current attendance (${attendance}), average marks (${avgMarks}), and ` +
    `${trendPhrase} place you in ${tierOutcomePhrase(riskLevel)}.`
  );
};