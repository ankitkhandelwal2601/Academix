import { useState } from "react";
import { Box, CircularProgress, Grid, Stack } from "@mui/material";

import { ReusableTypography } from "@components";
import useAuth from "@/hooks/useAuth";
import {
  useAllStudentsRisk,
  useRiskDashboard,
  useStudentRisk,
} from "@/hooks/useRiskPrediction";

import LearningPlanLinkCard from "@/pages/user-roles/common/learning/LearningPlanLinkCard";

import AiActionsPanel from "./AiActionsPanel";
import ContributingFactorsCard from "./ContributingFactorsCard";
import RiskSummaryCards from "./RiskSummaryCards";
import StudentRiskInfoBanner from "./StudentRiskInfoBanner";
import StudentRiskModelBreakdownDrawer from "./StudentRiskModelBreakdownDrawer";
import StudentRiskSummaryCard, {
  MODEL_BREAKDOWN_SECTION_ID,
} from "./StudentRiskSummaryCard";
import { STUDENT_PROGRAMME_OPTIONS } from "@/utils/constants/college-admin/studentProgrammes";
import StudentRiskTable from "./StudentRiskTable";

const FACULTY_VIEW_ROLES = new Set(["faculty", "college_admin"]);

const PROGRAMME_LABEL_BY_VALUE = STUDENT_PROGRAMME_OPTIONS.reduce(
  (accumulator, option) => {
    accumulator[option.value] = option.label;
    return accumulator;
  },
  {},
);

const RiskPrediction = ({ embedded = false }) => {
  const { user } = useAuth();
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const isFacultyView = FACULTY_VIEW_ROLES.has(user?.role);
  const studentId = user?.id;
  const collegeId = user?.college_id;
  const mentorId = user?.role === "faculty" ? user?.id : null;

  const { data: dashboard, isPending: dashboardLoading } = useRiskDashboard({
    collegeId,
    mentorId: user?.role === "faculty" ? mentorId : null,
    enabled: isFacultyView,
  });
  const { data: allStudents, isPending: tableLoading } = useAllStudentsRisk({
    collegeId,
    mentorId: user?.role === "faculty" ? mentorId : null,
    enabled: isFacultyView,
  });
  const {
    data: personalRisk,
    isPending: personalLoading,
    isError: personalRiskError,
    error: personalRiskErr,
  } = useStudentRisk(studentId);

  const header = embedded ? null : (
    <Box>
      <ReusableTypography variant="h1" color="secondaryDark">
        Risk Prediction
      </ReusableTypography>
      <ReusableTypography variant="body" color="tertiaryBlue">
        Scores use a trained Random Forest model on faculty-entered attendance,
        marks, and assignment metrics (Module 1).
      </ReusableTypography>
    </Box>
  );

  const studentInfoBanner = !isFacultyView ? <StudentRiskInfoBanner /> : null;

  if (!isFacultyView && personalLoading) {
    return (
      <Stack spacing={3}>
        {header}
        {studentInfoBanner}
        <Stack alignItems="center" py={4}>
          <CircularProgress size={32} />
        </Stack>
      </Stack>
    );
  }

  if (isFacultyView) {
    return (
      <Stack spacing={3}>
        {header}
        {dashboardLoading ? (
          <Stack alignItems="center" py={4}>
            <CircularProgress size={32} />
          </Stack>
        ) : (
          <RiskSummaryCards summary={dashboard} />
        )}
        {tableLoading ? (
          <Stack alignItems="center" py={4}>
            <CircularProgress size={32} />
          </Stack>
        ) : allStudents?.length ? (
          <StudentRiskTable students={allStudents} />
        ) : (
          <Box
            sx={{
              p: 2.5,
              borderRadius: "var(--radius-2xl)",
              bgcolor: "var(--color-white)",
              border: "1px solid var(--palette-primary-blue-20)",
            }}
          >
            <ReusableTypography color="tertiaryBlue">
              No risk results yet. Faculty must enter academic data for mentees
              under Academic data, then students with saved metrics appear here.
            </ReusableTypography>
          </Box>
        )}
      </Stack>
    );
  }

  if (personalRiskError) {
    const message =
      personalRiskErr?.response?.data?.message ||
      "Risk score is not available yet.";
    return (
      <Stack spacing={3}>
        {header}
        {studentInfoBanner}
        <Box
          sx={{
            p: 2.5,
            borderRadius: "var(--radius-2xl)",
            bgcolor: "var(--color-white)",
            border: "1px solid var(--palette-primary-blue-20)",
          }}
        >
          <ReusableTypography color="tertiaryBlue">{message}</ReusableTypography>
        </Box>
      </Stack>
    );
  }

  const risk = personalRisk ?? {};

  return (
    <Stack spacing={3}>
      {header}
      {studentInfoBanner}
      <StudentRiskSummaryCard
        risk={risk}
        user={user}
        onOpenBreakdown={() => setBreakdownOpen(true)}
      />

      <StudentRiskModelBreakdownDrawer
        open={breakdownOpen}
        onClose={() => setBreakdownOpen(false)}
        risk={risk}
        user={user}
        programmeLabelByValue={PROGRAMME_LABEL_BY_VALUE}
      />

      <Grid container spacing={2} alignItems="stretch">
        <Grid size={{ xs: 12, md: 7 }}>
          <ContributingFactorsCard
            factors={risk.factors}
            sectionId={MODEL_BREAKDOWN_SECTION_ID}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <AiActionsPanel
            actions={risk.ai_actions ?? []}
            riskLevel={risk.risk_level}
            onOpenStudyPlan={() => setBreakdownOpen(true)}
          />
        </Grid>
      </Grid>

      <LearningPlanLinkCard riskLevel={risk.risk_level} />
    </Stack>
  );
};

export default RiskPrediction;