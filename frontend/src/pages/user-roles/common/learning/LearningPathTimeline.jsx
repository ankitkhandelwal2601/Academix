import { Box, Stack } from "@mui/material";

import { ReusableTypography } from "@components";

import LearningSectionCard from "./LearningSectionCard";
import SeverityBadge from "./SeverityBadge";
import { formatPercent, severityStyle } from "./learningUtils";

const TimelineStep = ({ step, isLast }) => {
  const isFocus = "focus" === step.kind;
  const style = isFocus
    ? severityStyle(step.severity)
    : {
        main: "var(--palette-primary-blue)",
        track: "var(--palette-primary-blue-10)",
      };

  return (
    <Stack direction="row" spacing={2}>
      <Stack alignItems="center" sx={{ width: 28, flexShrink: 0 }}>
        <Box
          sx={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: style.track,
            border: `2px solid ${style.main}`,
          }}
        >
          <ReusableTypography
            variant="caption"
            fontWeight="semibold"
            sx={{ color: style.main }}
          >
            {step.order}
          </ReusableTypography>
        </Box>
        {isLast ? null : (
          <Box
            sx={{
              flex: 1,
              width: 2,
              minHeight: 20,
              bgcolor: "var(--palette-primary-blue-30)",
            }}
          />
        )}
      </Stack>

      <Stack
        direction="row"
        alignItems="flex-start"
        justifyContent="space-between"
        spacing={1}
        sx={{ flex: 1, pb: isLast ? 0 : 2 }}
      >
        <Stack spacing={0.25}>
          <ReusableTypography fontWeight="semibold" color="secondaryDark">
            {step.topic}
          </ReusableTypography>
          <ReusableTypography variant="caption" color="tertiaryBlue">
            {isFocus ? "Focus" : "Next: reinforce"}
            {step.score != null ? ` · currently ${formatPercent(step.score)}` : ""}
          </ReusableTypography>
        </Stack>
        {isFocus ? <SeverityBadge severity={step.severity} /> : null}
      </Stack>
    </Stack>
  );
};

/** Ordered study path per weak subject (weak topics in curriculum order). */
const LearningPathTimeline = ({ paths = [] }) => (
  <LearningSectionCard
    title="Learning path"
    subtitle="Follow the topics in this order; the last step keeps your momentum"
  >
    {paths.length === 0 ? (
      <ReusableTypography color="tertiaryBlue">
        No learning path needed right now.
      </ReusableTypography>
    ) : (
      <Stack spacing={3} direction={{ xs: "column", md: "row" }}>
        {paths.map((path) => (
          <Box key={path.subject_code} sx={{ flex: 1, minWidth: 0 }}>
            <ReusableTypography
              fontWeight="semibold"
              color="primaryBlue"
              sx={{ mb: 1.5 }}
            >
              {path.subject}
            </ReusableTypography>
            {path.steps.map((step, index) => (
              <TimelineStep
                key={step.topic}
                step={step}
                isLast={index === path.steps.length - 1}
              />
            ))}
          </Box>
        ))}
      </Stack>
    )}
  </LearningSectionCard>
);

export default LearningPathTimeline;
