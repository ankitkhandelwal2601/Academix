import { Box, CircularProgress, Stack } from "@mui/material";

import { ReusableTypography } from "@components";
import useAuth from "@/hooks/useAuth";
import { useLearningRecommendations } from "@/hooks/useLearning";
import LearningInfoBanner from "@/pages/user-roles/common/learning/LearningInfoBanner";
import LearningPlanView from "@/pages/user-roles/common/learning/LearningPlanView";
import { LEARNING_CARD_SX } from "@/pages/user-roles/common/learning/learningUtils";

/** Student view of Module 2: personalized learning recommendations. */
const LearningRecommendation = () => {
  const { user } = useAuth();
  const { data: plan, isPending, isError, error } = useLearningRecommendations(
    user?.id,
  );

  return (
    <Stack spacing={3}>
      <Box>
        <ReusableTypography variant="h1" color="secondaryDark">
          Learning Recommendation
        </ReusableTypography>
        <ReusableTypography variant="body" color="tertiaryBlue">
          Weak topics, resources, practice questions and a study plan tailored
          to your topic-level performance (Module 2).
        </ReusableTypography>
      </Box>

      <LearningInfoBanner />

      {isPending ? (
        <Stack alignItems="center" py={4}>
          <CircularProgress size={32} />
        </Stack>
      ) : isError ? (
        <Box sx={LEARNING_CARD_SX}>
          <ReusableTypography color="tertiaryBlue">
            {error?.response?.data?.message ||
              "Your learning recommendations could not be loaded."}
          </ReusableTypography>
        </Box>
      ) : (
        <LearningPlanView plan={plan} />
      )}
    </Stack>
  );
};

export default LearningRecommendation;
