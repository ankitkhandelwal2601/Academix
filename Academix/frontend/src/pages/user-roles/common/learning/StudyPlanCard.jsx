import { Box, Stack } from "@mui/material";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";

import { ReusableTypography } from "@components";

import LearningSectionCard from "./LearningSectionCard";
import SeverityBadge from "./SeverityBadge";

/** Weekly study plan per weak subject, scaled by severity and learner profile. */
const StudyPlanCard = ({ plans = [], profile = null }) => (
  <LearningSectionCard
    title="Study plan"
    subtitle={
      profile
        ? `Hours are tuned to your learner profile: ${profile.label}`
        : "Daily time and weekly schedule per weak subject"
    }
  >
    {plans.length === 0 ? (
      <ReusableTypography color="tertiaryBlue">
        No study plan needed right now.
      </ReusableTypography>
    ) : (
      <Stack spacing={2.5}>
        {plans.map((plan) => (
          <Box
            key={plan.subject_code}
            sx={{
              p: 2,
              borderRadius: "var(--radius-xl)",
              border: "1px solid var(--palette-primary-blue-20)",
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="flex-start"
              spacing={1}
              sx={{ mb: 1 }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <ScheduleOutlinedIcon sx={{ color: "var(--palette-primary-blue)" }} />
                <ReusableTypography fontWeight="semibold" color="secondaryDark">
                  {plan.summary}
                </ReusableTypography>
              </Stack>
              <SeverityBadge severity={plan.severity} />
            </Stack>

            <ReusableTypography
              variant="body"
              color="tertiaryBlue"
              sx={{ mb: 1.5, lineHeight: 1.5 }}
            >
              {plan.strategy}
            </ReusableTypography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "repeat(2, 1fr)",
                  sm: "repeat(4, 1fr)",
                },
                gap: 1,
              }}
            >
              {plan.weekly_schedule.map((entry) => (
                <Box
                  key={entry.day}
                  sx={{
                    p: 1,
                    borderRadius: "var(--radius-lg)",
                    bgcolor: "var(--palette-primary-blue-5)",
                    border: "1px solid var(--palette-primary-blue-10)",
                  }}
                >
                  <ReusableTypography
                    variant="caption"
                    fontWeight="semibold"
                    color="primaryBlue"
                    sx={{ display: "block" }}
                  >
                    {entry.day}
                  </ReusableTypography>
                  <ReusableTypography variant="caption" color="secondaryDark">
                    {entry.activity}
                  </ReusableTypography>
                </Box>
              ))}
            </Box>

            <ReusableTypography
              variant="caption"
              color="tertiaryBlue"
              sx={{ display: "block", mt: 1.5 }}
            >
              {plan.checkpoint}
            </ReusableTypography>
          </Box>
        ))}
      </Stack>
    )}
  </LearningSectionCard>
);

export default StudyPlanCard;
