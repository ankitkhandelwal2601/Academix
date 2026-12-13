import { Box, Stack } from "@mui/material";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import { Link as RouterLink } from "react-router-dom";

import { ReusableTypography } from "@components";
import useAuth from "@/hooks/useAuth";
import { useStudentLearning } from "@/hooks/useLearning";

import { LEARNING_CARD_SX } from "./learningUtils";

/**
 * Module 1 -> Module 2 link shown on the student's Risk Prediction page.
 * Renders nothing unless the student has weak topics.
 */
const LearningPlanLinkCard = ({ riskLevel }) => {
  const { user } = useAuth();
  const { data: learning } = useStudentLearning(user?.id);

  const weakTopics = learning?.weak_topics ?? [];
  if (0 === weakTopics.length) {
    return null;
  }

  const isElevated = "High" === riskLevel || "Medium" === riskLevel;
  const accent = isElevated ? "var(--color-error)" : "var(--palette-primary-blue)";

  return (
    <Box
      sx={{
        ...LEARNING_CARD_SX,
        borderColor: isElevated ? accent : "var(--palette-primary-blue-20)",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
      >
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
          <AutoStoriesOutlinedIcon sx={{ color: accent, mt: 0.25 }} />
          <Stack spacing={0.5}>
            <ReusableTypography fontWeight="semibold" color="secondaryDark">
              Personalized learning plan
            </ReusableTypography>
            <ReusableTypography variant="body" color="tertiaryBlue">
              {isElevated
                ? `Your risk level is ${riskLevel}. Work through your ${weakTopics.length} weak topic(s), starting with ${weakTopics[0].topic}, to strengthen your results.`
                : `${weakTopics.length} weak topic(s) were found. Open your plan for resources and practice questions.`}
            </ReusableTypography>
          </Stack>
        </Stack>
        <RouterLink
          to="/student/learning"
          style={{
            color: "var(--palette-primary-blue)",
            fontSize: "0.875rem",
            fontWeight: 600,
            textDecoration: "none",
            whiteSpace: "nowrap",
          }}
        >
          Open Learning Recommendation →
        </RouterLink>
      </Stack>
    </Box>
  );
};

export default LearningPlanLinkCard;
