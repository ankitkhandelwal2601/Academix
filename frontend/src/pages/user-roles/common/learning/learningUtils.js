export const SEVERITY_STYLES = {
  Critical: {
    main: "var(--color-error)",
    track: "var(--color-error-subtle)",
    label: "CRITICAL",
  },
  Moderate: {
    main: "var(--color-warning)",
    track: "var(--color-warning-subtle)",
    label: "MODERATE",
  },
  Mild: {
    main: "#b89400",
    track: "rgba(245, 217, 10, 0.18)",
    label: "MILD",
  },
};

const FALLBACK_SEVERITY = {
  main: "var(--color-text-tertiary)",
  track: "var(--palette-primary-blue-10)",
  label: "—",
};

export const severityStyle = (severity) =>
  SEVERITY_STYLES[severity] ?? FALLBACK_SEVERITY;

export const LEARNING_CARD_SX = {
  bgcolor: "var(--color-white)",
  border: "1px solid var(--palette-primary-blue-20)",
  borderRadius: "var(--radius-2xl)",
  p: 2.5,
};

export const RESOURCE_TYPE_LABELS = {
  video: "Video",
  pdf: "PDF",
  notes: "Notes",
  article: "Article",
};

export const formatPercent = (value) => {
  if (value === undefined || value === null || value === "") {
    return "—";
  }
  const numeric = Number(value);
  return Number.isNaN(numeric) ? "—" : `${Number(numeric.toFixed(1))}%`;
};

export const formatSigned = (value, suffix = "") => {
  if (value === undefined || value === null || value === "") {
    return "—";
  }
  const numeric = Number(value);
  if (Number.isNaN(numeric)) {
    return "—";
  }
  const rounded = Number(numeric.toFixed(1));
  return `${rounded > 0 ? "+" : ""}${rounded}${suffix}`;
};

export const formatDate = (value) => {
  if (!value) {
    return "—";
  }
  const date = new Date(String(value).replace(" ", "T") + "Z");
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};
