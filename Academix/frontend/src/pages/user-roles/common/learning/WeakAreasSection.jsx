import { Box, Stack } from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingFlatIcon from "@mui/icons-material/TrendingFlat";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

import { ReusableTypography } from "@components";

import LearningSectionCard from "./LearningSectionCard";
import SeverityBadge from "./SeverityBadge";
import { formatPercent, formatSigned, severityStyle } from "./learningUtils";

const ScoreBar = ({ value, color }) => (
  <Box
    sx={{
      height: 6,
      borderRadius: "var(--radius-3xl)",
      bgcolor: "var(--palette-primary-blue-10)",
      overflow: "hidden",
    }}
  >
    <Box
      sx={{
        height: "100%",
        width: `${Math.min(100, Math.max(0, Number(value) || 0))}%`,
        bgcolor: color,
        borderRadius: "var(--radius-3xl)",
      }}
    />
  </Box>
);

const TREND_ICONS = {
  improving: { Icon: TrendingUpIcon, color: "var(--color-success)", label: "Improving" },
  declining: { Icon: TrendingDownIcon, color: "var(--color-error)", label: "Declining" },
  stable: { Icon: TrendingFlatIcon, color: "var(--color-text-tertiary)", label: "Stable" },
};

const TrendIndicator = ({ trend, change }) => {
  const config = TREND_ICONS[trend];
  if (!config) {
    return null;
  }
  const { Icon, color, label } = config;
  return (
    <Stack direction="row" spacing={0.5} alignItems="center">
      <Icon sx={{ fontSize: 16, color }} />
      <ReusableTypography variant="caption" sx={{ color }}>
        {label} ({formatSigned(change)})
      </ReusableTypography>
    </Stack>
  );
};

export const WeakSubjectsCard = ({ subjects = [], strongSubjects = [] }) => (
  <LearningSectionCard
    title="Weak subjects"
    subtitle="Subjects that contain at least one weak topic"
  >
    <Stack spacing={1.5}>
      {subjects.length === 0 ? (
        <ReusableTypography color="tertiaryBlue">
          No weak subjects detected.
        </ReusableTypography>
      ) : (
        subjects.map((subject) => {
          const style = severityStyle(subject.severity);
          return (
            <Box
              key={subject.subject_code}
              sx={{
                p: 1.75,
                borderRadius: "var(--radius-xl)",
                bgcolor: style.track,
                border: `1px solid ${style.main}`,
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                spacing={1}
                sx={{ mb: 1 }}
              >
                <ReusableTypography fontWeight="semibold" color="secondaryDark">
                  {subject.subject}
                </ReusableTypography>
                <SeverityBadge severity={subject.severity} />
              </Stack>
              <ScoreBar value={subject.subject_avg} color={style.main} />
              <ReusableTypography
                variant="caption"
                color="tertiaryBlue"
                sx={{ display: "block", mt: 0.75 }}
              >
                Average {formatPercent(subject.subject_avg)} ·{" "}
                {subject.weak_topic_count} of {subject.topic_count} topics weak
              </ReusableTypography>
            </Box>
          );
        })
      )}

      {strongSubjects.length ? (
        <Box sx={{ pt: 1 }}>
          <ReusableTypography
            fontWeight="semibold"
            color="secondaryDark"
            sx={{
              fontSize: "0.6875rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              mb: 1,
            }}
          >
            Strong subjects
          </ReusableTypography>
          <Stack spacing={0.75}>
            {strongSubjects.map((subject) => (
              <Stack
                key={subject.subject_code}
                direction="row"
                alignItems="center"
                spacing={1}
              >
                <CheckCircleOutlineOutlinedIcon
                  sx={{ fontSize: 18, color: "var(--color-success)" }}
                />
                <ReusableTypography color="secondaryDark" sx={{ flex: 1 }}>
                  {subject.subject}
                </ReusableTypography>
                <ReusableTypography fontWeight="semibold" color="secondaryDark">
                  {formatPercent(subject.subject_avg)}
                </ReusableTypography>
              </Stack>
            ))}
          </Stack>
        </Box>
      ) : null}
    </Stack>
  </LearningSectionCard>
);

export const WeakTopicsPanel = ({ topics = [] }) => (
  <LearningSectionCard
    title="Weak topics"
    subtitle="Ranked from the lowest score. Gap is measured against the class average."
  >
    {topics.length === 0 ? (
      <ReusableTypography color="tertiaryBlue">
        No weak topics detected.
      </ReusableTypography>
    ) : (
      <Stack spacing={1.5}>
        {topics.map((topic) => {
          const style = severityStyle(topic.severity);
          return (
            <Box
              key={topic.topic_id}
              sx={{
                p: 1.75,
                borderRadius: "var(--radius-xl)",
                border: "1px solid var(--palette-primary-blue-20)",
              }}
            >
              <Stack direction="row" alignItems="flex-start" spacing={1.5}>
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    flexShrink: 0,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: style.track,
                    border: `1px solid ${style.main}`,
                  }}
                >
                  <ReusableTypography
                    variant="caption"
                    fontWeight="semibold"
                    sx={{ color: style.main }}
                  >
                    {topic.priority}
                  </ReusableTypography>
                </Box>

                <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    spacing={1}
                  >
                    <Stack spacing={0.25} sx={{ minWidth: 0 }}>
                      <ReusableTypography fontWeight="semibold" color="secondaryDark">
                        {topic.topic}
                      </ReusableTypography>
                      <ReusableTypography variant="caption" color="tertiaryBlue">
                        {topic.subject}
                      </ReusableTypography>
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <ReusableTypography
                        fontWeight="semibold"
                        sx={{ color: style.main, fontSize: "1.125rem" }}
                      >
                        {formatPercent(topic.score)}
                      </ReusableTypography>
                      <SeverityBadge severity={topic.severity} />
                    </Stack>
                  </Stack>

                  <ScoreBar value={topic.score} color={style.main} />

                  <Stack
                    direction="row"
                    flexWrap="wrap"
                    columnGap={2.5}
                    rowGap={0.5}
                    alignItems="center"
                  >
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      Quiz {formatPercent(topic.quiz_score)} · Assignment{" "}
                      {formatPercent(topic.assignment_score)} · Exam{" "}
                      {formatPercent(topic.exam_score)}
                    </ReusableTypography>
                    {topic.class_average != null ? (
                      <ReusableTypography variant="caption" color="tertiaryBlue">
                        Class {formatPercent(topic.class_average)} (
                        {formatSigned(topic.performance_gap)} pts)
                      </ReusableTypography>
                    ) : null}
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      {topic.attempt_count} attempts
                    </ReusableTypography>
                    <TrendIndicator trend={topic.score_trend} change={topic.score_change} />
                  </Stack>
                </Stack>
              </Stack>
            </Box>
          );
        })}
      </Stack>
    )}
  </LearningSectionCard>
);
