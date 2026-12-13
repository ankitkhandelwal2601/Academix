import { Box, Grid, Stack } from "@mui/material";

import { ReusableTypography } from "@components";

import LearningSectionCard from "./LearningSectionCard";
import SeverityBadge from "./SeverityBadge";
import { formatDate, formatPercent, formatSigned } from "./learningUtils";

const STATUS_COLORS = {
  Resolved: "var(--color-success)",
  Improving: "var(--color-success)",
  Declining: "var(--color-error)",
  "No change": "var(--color-text-tertiary)",
};

const StatTile = ({ label, value }) => (
  <Box
    sx={{
      p: 1.5,
      borderRadius: "var(--radius-xl)",
      bgcolor: "var(--palette-primary-blue-5)",
      border: "1px solid var(--palette-primary-blue-10)",
    }}
  >
    <ReusableTypography variant="caption" color="tertiaryBlue">
      {label}
    </ReusableTypography>
    <ReusableTypography
      fontWeight="semibold"
      color="secondaryDark"
      sx={{ fontSize: "1.25rem" }}
    >
      {value}
    </ReusableTypography>
  </Box>
);

/** Baseline vs latest score for every topic that was ever flagged weak. */
const ProgressTracker = ({ progress }) => {
  const items = progress?.items ?? [];

  return (
    <LearningSectionCard
      title="Progress tracker"
      subtitle={
        progress?.tracked_since
          ? `Tracking since ${formatDate(progress.tracked_since)}. Scores update when new topic results are recorded.`
          : "Tracking starts once weak topics are detected."
      }
    >
      {items.length === 0 ? (
        <ReusableTypography color="tertiaryBlue">
          Nothing to track yet.
        </ReusableTypography>
      ) : (
        <Stack spacing={2}>
          <Grid container spacing={1.5}>
            <Grid size={{ xs: 4 }}>
              <StatTile label="Topics tracked" value={progress.tracked_count} />
            </Grid>
            <Grid size={{ xs: 4 }}>
              <StatTile
                label="Improving or resolved"
                value={progress.improving_count}
              />
            </Grid>
            <Grid size={{ xs: 4 }}>
              <StatTile
                label="Average change"
                value={formatSigned(progress.average_change, " pts")}
              />
            </Grid>
          </Grid>

          <Stack spacing={1}>
            {items.map((item) => (
              <Stack
                key={`${item.subject}-${item.topic}`}
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={2}
                sx={{
                  py: 1.25,
                  borderBottom: "1px solid var(--palette-primary-blue-10)",
                }}
              >
                <Stack spacing={0.25} sx={{ minWidth: 0 }}>
                  <ReusableTypography fontWeight="semibold" color="secondaryDark">
                    {item.topic}
                  </ReusableTypography>
                  <ReusableTypography variant="caption" color="tertiaryBlue">
                    {item.subject} · {formatPercent(item.baseline_score)} →{" "}
                    {formatPercent(item.latest_score)} (
                    {formatSigned(item.change, " pts")})
                  </ReusableTypography>
                </Stack>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <ReusableTypography
                    fontWeight="semibold"
                    sx={{ color: STATUS_COLORS[item.status] }}
                  >
                    {item.status}
                  </ReusableTypography>
                  <SeverityBadge severity={item.severity} />
                </Stack>
              </Stack>
            ))}
          </Stack>
        </Stack>
      )}
    </LearningSectionCard>
  );
};

export default ProgressTracker;
