export const RISK_LEVELS = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
};

export const riskLevelFromScore = (score) => {
  const value = Number(score);
  if (Number.isNaN(value)) {
    return RISK_LEVELS.MEDIUM;
  }
  if (value <= 40) {
    return RISK_LEVELS.LOW;
  }
  if (value <= 70) {
    return RISK_LEVELS.MEDIUM;
  }
  return RISK_LEVELS.HIGH;
};

export const riskLevelColors = (level) => {
  const normalized = String(level ?? "").trim().toLowerCase();
  if (normalized === "low") {
    return {
      main: "var(--color-success)",
      track: "var(--color-success-subtle)",
      label: "LOW RISK",
    };
  }
  if (normalized === "high") {
    return {
      main: "var(--color-error)",
      track: "var(--color-error-subtle)",
      label: "HIGH RISK",
    };
  }
  return {
    main: "var(--color-warning)",
    track: "var(--color-warning-subtle)",
    label: "MEDIUM RISK",
  };
};

export const formatRiskFilterLabel = (level) => {
  if (!level || level === "all") {
    return "All levels";
  }
  return `${level} risk`;
};