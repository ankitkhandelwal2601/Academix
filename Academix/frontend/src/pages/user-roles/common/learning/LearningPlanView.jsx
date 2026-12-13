import { Box, Grid, Stack } from "@mui/material";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";

import { ReusableTypography } from "@components";
import RiskLevelBadge from "@/pages/user-roles/common/student-profile/risk/RiskLevelBadge";

import LearningPathTimeline from "./LearningPathTimeline";
import LearningSectionCard from "./LearningSectionCard";
import ProgressTracker from "./ProgressTracker";
import {
  LearningResourcesCard,
  PracticeQuestionsCard,
  RecommendedTopicsCard,
} from "./RecommendationSections";
import StudyPlanCard from "./StudyPlanCard";
import { WeakSubjectsCard, WeakTopicsPanel } from "./WeakAreasSection";
import { LEARNING_CARD_SX } from "./learningUtils";

const OverviewTile = ({ label, children }) => (
  <Box sx={{ ...LEARNING_CARD_SX, p: 2, height: "100%" }}>
    <Stack spacing={0.75}>
      <ReusableTypography variant="caption" color="tertiaryBlue">
        {label}
      </ReusableTypography>
      {children}
    </Stack>
  </Box>
);

const InterventionBanner = ({ intervention }) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "flex-start",
      gap: 1.5,
      p: 2,
      borderRadius: "var(--radius-2xl)",
      bgcolor: "var(--color-error-subtle)",
      border: "1px solid var(--color-error)",
    }}
  >
    <WarningAmberOutlinedIcon sx={{ color: "var(--color-error)" }} />
    <ReusableTypography color="secondaryDark" sx={{ lineHeight: 1.5 }}>
      {intervention.message}
    </ReusableTypography>
  </Box>
);

/**
 * Full Module 2 plan for one student (GET /api/learning/recommendations/:id).
 */
const LearningPlanView = ({ plan }) => {
  if (!plan?.has_data || !plan.weak_topics?.length) {
    return (
      <LearningSectionCard
        title={plan?.has_data ? "No weak topics detected" : "No topic scores yet"}
      >
        <ReusableTypography color="tertiaryBlue">
          {plan?.message ??
            "Your learning plan appears once topic-level scores are recorded."}
        </ReusableTypography>
      </LearningSectionCard>
    );
  }

  const profile = plan.learning_profile;

  return (
    <Stack spacing={3}>
      {plan.intervention ? (
        <InterventionBanner intervention={plan.intervention} />
      ) : null}

      <Grid container spacing={2}>
        <Grid size={{ xs: 6, md: 3 }}>
          <OverviewTile label="Weak subjects">
            <ReusableTypography
              fontWeight="semibold"
              sx={{ fontSize: "1.5rem", color: "var(--color-error)" }}
            >
              {plan.weak_subjects.length}
            </ReusableTypography>
          </OverviewTile>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <OverviewTile label="Weak topics">
            <ReusableTypography
              fontWeight="semibold"
              sx={{ fontSize: "1.5rem", color: "var(--color-warning)" }}
            >
              {plan.weak_topics.length}
            </ReusableTypography>
          </OverviewTile>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <OverviewTile label="Learner profile (K-Means)">
            <ReusableTypography fontWeight="semibold" color="secondaryDark">
              {profile?.label ?? "—"}
            </ReusableTypography>
            {profile?.description ? (
              <ReusableTypography variant="caption" color="tertiaryBlue">
                {profile.description}
              </ReusableTypography>
            ) : null}
          </OverviewTile>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <OverviewTile label="Risk level (Risk Prediction)">
            {plan.risk ? (
              <Stack spacing={0.75} alignItems="flex-start">
                <RiskLevelBadge level={plan.risk.risk_level} />
                <ReusableTypography variant="caption" color="tertiaryBlue">
                  Score {plan.risk.risk_score}%
                </ReusableTypography>
              </Stack>
            ) : (
              <ReusableTypography color="tertiaryBlue">Not available</ReusableTypography>
            )}
          </OverviewTile>
        </Grid>
      </Grid>

      <Grid container spacing={2} alignItems="stretch">
        <Grid size={{ xs: 12, md: 5 }}>
          <WeakSubjectsCard
            subjects={plan.weak_subject_details}
            strongSubjects={plan.strong_subjects}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <WeakTopicsPanel topics={plan.weak_topics} />
        </Grid>
      </Grid>

      <Grid container spacing={2} alignItems="stretch">
        <Grid size={{ xs: 12, md: 6 }}>
          <RecommendedTopicsCard
            items={plan.recommended_topics}
            severityActions={plan.severity_actions}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <StudyPlanCard plans={plan.study_plan} profile={profile} />
        </Grid>
      </Grid>

      <LearningPathTimeline paths={plan.learning_path} />

      <Grid container spacing={2} alignItems="stretch">
        <Grid size={{ xs: 12, md: 6 }}>
          <LearningResourcesCard resources={plan.resources} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <PracticeQuestionsCard groups={plan.practice_questions} />
        </Grid>
      </Grid>

      <ProgressTracker progress={plan.progress} />
    </Stack>
  );
};

export default LearningPlanView;
