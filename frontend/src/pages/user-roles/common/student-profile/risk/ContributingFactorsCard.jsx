import { useMemo, useState } from "react";
import {
  Box,
  Grid,
  LinearProgress,
  Stack,
} from "@mui/material";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import MemoryOutlinedIcon from "@mui/icons-material/MemoryOutlined";
import StorageOutlinedIcon from "@mui/icons-material/StorageOutlined";

import { ReusableTypography } from "@components";

import {
  delaysStatus,
  FACTOR_IMPACT_COPY,
  failuresStatus,
  formatTrendDisplay,
  parseAttendancePercent,
  trendStatus,
} from "./contributingFactorPresentation";

const TONE_STYLES = {
  success: {
    color: "var(--color-success)",
    bg: "var(--color-success-subtle)",
  },
  warning: {
    color: "var(--color-warning)",
    bg: "var(--color-warning-subtle)",
  },
  error: {
    color: "var(--color-error)",
    bg: "var(--color-error-subtle)",
  },
  neutral: {
    color: "var(--palette-primary-blue)",
    bg: "var(--palette-primary-blue-10)",
  },
};

const StatusPill = ({ label, tone = "neutral" }) => {
  const styles = TONE_STYLES[tone] ?? TONE_STYLES.neutral;
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        px: 1,
        py: 0.25,
        borderRadius: "var(--radius-3xl)",
        bgcolor: styles.bg,
        border: `1px solid ${styles.color}`,
      }}
    >
      <ReusableTypography variant="caption" fontWeight="semibold" sx={{ color: styles.color }}>
        {label}
      </ReusableTypography>
    </Box>
  );
};

const FactorMetricCard = ({
  factorId,
  label,
  value,
  valueColor,
  progress,
  progressColor,
  footer,
  statusPill,
  selected,
  onSelect,
}) => (
  <Box
    component="button"
    type="button"
    onClick={() => onSelect(factorId)}
    sx={{
      width: "100%",
      textAlign: "left",
      p: 1.75,
      borderRadius: "var(--radius-xl)",
      bgcolor: selected ? "var(--palette-primary-blue-5)" : "var(--color-white)",
      border: selected
        ? "1px solid var(--palette-primary-blue-30)"
        : "1px solid var(--palette-primary-blue-20)",
      cursor: "pointer",
      transition: "border-color 0.15s ease, background-color 0.15s ease",
      "&:hover": {
        borderColor: "var(--palette-primary-blue-30)",
        bgcolor: "var(--palette-primary-blue-5)",
      },
    }}
  >
    <Stack spacing={1}>
      <ReusableTypography variant="caption" color="tertiaryBlue">
        {label}
      </ReusableTypography>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
        <ReusableTypography
          fontWeight="semibold"
          color="secondaryDark"
          sx={{
            fontSize: "1.25rem",
            ...(valueColor ? { color: valueColor } : {}),
          }}
        >
          {value ?? "—"}
        </ReusableTypography>
        {statusPill}
      </Stack>
      {progress != null ? (
        <LinearProgress
          variant="determinate"
          value={Math.min(100, Math.max(0, progress))}
          sx={{
            height: 6,
            borderRadius: "var(--radius-3xl)",
            bgcolor: "var(--palette-primary-blue-10)",
            "& .MuiLinearProgress-bar": {
              borderRadius: "var(--radius-3xl)",
              bgcolor: progressColor,
            },
          }}
        />
      ) : null}
      <Stack direction="row" alignItems="center" spacing={0.5}>
        {footer?.icon}
        <ReusableTypography variant="caption" color="tertiaryBlue">
          {footer?.text}
        </ReusableTypography>
      </Stack>
    </Stack>
  </Box>
);

const ContributingFactorsCard = ({ factors = {}, sectionId }) => {
  const {
    attendance,
    avg_marks: avgMarks,
    assignment_delays: delays,
    marks_trend: marksTrend,
    past_failures: pastFailures,
  } = factors;

  const attendancePercent = parseAttendancePercent(attendance);
  const trendDisplay = formatTrendDisplay(marksTrend);
  const trendNumeric = Number(marksTrend);
  const delaysMeta = delaysStatus(delays);
  const trendMeta = trendStatus(marksTrend);
  const failuresMeta = failuresStatus(pastFailures);

  const factorCards = useMemo(
    () => [
      {
        id: "attendance",
        label: "Attendance",
        value: attendance ?? "—",
        progress: attendancePercent,
        progressColor: "var(--color-success)",
        statusPill: null,
        footer: {
          icon: (
            <CalendarMonthOutlinedIcon
              sx={{ fontSize: "0.875rem", color: "var(--palette-primary-blue)" }}
            />
          ),
          text: "Synced from Academic data",
        },
      },
      {
        id: "avg_marks",
        label: "Average marks",
        value:
          avgMarks !== undefined && avgMarks !== null ? `${avgMarks}%` : "—",
        progress: avgMarks != null ? Number(avgMarks) : null,
        progressColor: "var(--palette-primary-blue)",
        statusPill: null,
        footer: {
          icon: (
            <StorageOutlinedIcon
              sx={{ fontSize: "0.875rem", color: "var(--palette-primary-blue)" }}
            />
          ),
          text: "Synced from Marks Management",
        },
      },
      {
        id: "assignment_delays",
        label: "Assignment delays",
        value: delays ?? "—",
        progress: null,
        statusPill: (
          <StatusPill label={delaysMeta.label} tone={delaysMeta.tone} />
        ),
        footer: { text: "Late submissions count" },
      },
      {
        id: "marks_trend",
        label: "Marks trend",
        value: trendDisplay,
        progress: null,
        valueColor:
          !Number.isNaN(trendNumeric) && trendNumeric > 0
            ? "var(--color-success)"
            : !Number.isNaN(trendNumeric) && trendNumeric < 0
              ? "var(--color-warning)"
              : undefined,
        statusPill: <StatusPill label={trendMeta.label} tone={trendMeta.tone} />,
        footer: { text: "Current vs previous term average" },
      },
      {
        id: "past_failures",
        label: "Past failures",
        value: pastFailures ?? "—",
        progress: null,
        statusPill: (
          <StatusPill label={failuresMeta.label} tone={failuresMeta.tone} />
        ),
        footer: { text: "Historical subject backlogs" },
      },
    ],
    [
      attendance,
      attendancePercent,
      avgMarks,
      delays,
      delaysMeta,
      failuresMeta,
      pastFailures,
      trendDisplay,
      trendMeta,
      trendNumeric,
    ],
  );

  const [selectedFactor, setSelectedFactor] = useState("attendance");
  const inspectorText =
    FACTOR_IMPACT_COPY[selectedFactor]?.(
      factorCards.find((card) => card.id === selectedFactor)?.value,
    ) ??
    "Select a factor card to inspect how it influences your Random Forest risk score.";

  return (
    <Box
      id={sectionId}
      sx={{
        bgcolor: "var(--color-white)",
        border: "1px solid var(--palette-primary-blue-20)",
        borderRadius: "var(--radius-2xl)",
        p: 2.5,
        height: "100%",
      }}
    >
      <Stack spacing={2}>
        <Stack
          direction="row"
          alignItems="flex-start"
          justifyContent="space-between"
          gap={1}
          flexWrap="wrap"
        >
          <Stack spacing={0.5}>
            <ReusableTypography
              fontWeight="semibold"
              color="secondaryDark"
              sx={{ fontSize: "1.125rem" }}
            >
              Contributing factors
            </ReusableTypography>
            <ReusableTypography variant="body" color="tertiaryBlue">
              Read-only academic metrics from faculty Academic data and Marks
              Management.
            </ReusableTypography>
          </Stack>
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 0.75,
              px: 1.25,
              py: 0.5,
              borderRadius: "var(--radius-3xl)",
              border: "1px solid var(--palette-primary-blue-20)",
              bgcolor: "var(--palette-primary-blue-5)",
            }}
          >
            <MemoryOutlinedIcon
              sx={{ fontSize: "0.9rem", color: "var(--palette-primary-blue)" }}
            />
            <ReusableTypography variant="caption" fontWeight="semibold" color="primaryBlue">
              5 ML features
            </ReusableTypography>
          </Box>
        </Stack>

        <Grid container spacing={1.5}>
          {factorCards.map((card) => (
            <Grid key={card.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <FactorMetricCard
                factorId={card.id}
                label={card.label}
                value={card.value}
                valueColor={card.valueColor}
                progress={card.progress}
                progressColor={card.progressColor}
                footer={card.footer}
                statusPill={card.statusPill}
                selected={selectedFactor === card.id}
                onSelect={setSelectedFactor}
              />
            </Grid>
          ))}
        </Grid>

        <Box
          sx={{
            p: 1.75,
            borderRadius: "var(--radius-xl)",
            bgcolor: "var(--palette-primary-blue-10)",
            border: "1px solid var(--palette-primary-blue-20)",
          }}
        >
          <Stack direction="row" spacing={1.25} alignItems="flex-start">
            <InsightsOutlinedIcon
              sx={{ fontSize: 20, color: "var(--palette-primary-blue)", mt: 0.25 }}
            />
            <Stack spacing={0.5}>
              <ReusableTypography fontWeight="semibold" color="secondaryDark">
                Feature impact inspector
              </ReusableTypography>
              <ReusableTypography variant="body" color="tertiaryBlue" sx={{ lineHeight: 1.55 }}>
                {inspectorText}
              </ReusableTypography>
            </Stack>
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
};

export default ContributingFactorsCard;