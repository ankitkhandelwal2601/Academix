import { Box, Stack } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

import { ReusableTypography } from "@components";
import useAuth from "@/hooks/useAuth";
import { useStudentLearning } from "@/hooks/useLearning";

import SeverityBadge from "./SeverityBadge";
import { LEARNING_CARD_SX, formatPercent } from "./learningUtils";

const Detail = ({ label, children }) => (
  <Stack spacing={0.25}>
    <ReusableTypography variant="caption" color="tertiaryBlue">
      {label}
    </ReusableTypography>
    {children}
  </Stack>
);

/** Student dashboard widget: top weak subject, top weak topic, quick link. */
const LearningDashboardWidget = () => {
  const { user } = useAuth();
  const { data: learning, isError } = useStudentLearning(user?.id);

  const topTopic = learning?.weak_topics?.[0];
  const topSubject = learning?.weak_subject_details?.[0];

  return (
    <Box sx={LEARNING_CARD_SX}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
      >
        <Stack spacing={1.5}>
          <ReusableTypography fontWeight="semibold" color="secondaryDark">
            Module 2 — Learning recommendation
          </ReusableTypography>

          {isError ? (
            <ReusableTypography variant="caption" color="tertiaryBlue">
              Your learning recommendations could not be loaded.
            </ReusableTypography>
          ) : !learning?.has_data ? (
            <ReusableTypography variant="caption" color="tertiaryBlue">
              No topic-level scores recorded yet.
            </ReusableTypography>
          ) : !topTopic ? (
            <ReusableTypography color="tertiaryBlue">
              No weak topics detected. Keep it up.
            </ReusableTypography>
          ) : (
            <Stack direction="row" spacing={4} flexWrap="wrap" rowGap={1.5}>
              <Detail label="Top weak subject">
                <ReusableTypography fontWeight="semibold" color="secondaryDark">
                  {topSubject?.subject ?? topTopic.subject}
                </ReusableTypography>
              </Detail>
              <Detail label="Top weak topic">
                <Stack direction="row" spacing={1} alignItems="center">
                  <ReusableTypography fontWeight="semibold" color="secondaryDark">
                    {topTopic.topic} ({formatPercent(topTopic.score)})
                  </ReusableTypography>
                  <SeverityBadge severity={topTopic.severity} />
                </Stack>
              </Detail>
            </Stack>
          )}
        </Stack>
        <RouterLink
          to="/student/learning"
          style={{
            color: "var(--palette-primary-blue)",
            fontSize: "0.875rem",
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          Open Learning Recommendation →
        </RouterLink>
      </Stack>
    </Box>
  );
};

export default LearningDashboardWidget;
