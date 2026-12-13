import { Box, CircularProgress, Grid, Stack } from "@mui/material";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import PendingActionsOutlinedIcon from "@mui/icons-material/PendingActionsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";

import { ReusableTypography } from "@components";
import useAuth from "@/hooks/useAuth";
import useCollege from "@/hooks/useCollege";
import useCollegeFaculty from "@/hooks/useCollegeFaculty";
import useCollegeStudents from "@/hooks/useCollegeStudents";
import { useLearningDashboard } from "@/hooks/useLearning";
import { usePendingSignups } from "@/hooks/usePendingSignups";
import { useRiskDashboard } from "@/hooks/useRiskPrediction";
import { normalizeCollegeId } from "@/utils/college-admin/facultyMentorOptions";
import {
  DashboardKpiCard,
  DashboardSectionCard,
  DashboardWelcomeBanner,
  DistributionBarRow,
  QuickActionTile,
} from "@/pages/user-roles/common/dashboard/DashboardWidgets";

const CollegeAdminOverview = () => {
  const { user } = useAuth();
  const collegeId = normalizeCollegeId(user?.college_id);

  const { data: collegeData } = useCollege(collegeId);
  const college = collegeData?.college ?? collegeData;
  const collegeCode = college?.college_code ?? user?.college_code;

  const { data: facultyData, isPending: facultyLoading } = useCollegeFaculty(
    collegeId,
    collegeCode,
  );
  const { data: studentsData, isPending: studentsLoading } = useCollegeStudents(
    collegeId,
    collegeCode,
  );
  const { data: pendingData, isPending: pendingLoading } =
    usePendingSignups(collegeId);
  const { data: riskSummary, isPending: riskLoading } = useRiskDashboard({
    collegeId,
  });
  const { data: learningData, isPending: learningLoading } =
    useLearningDashboard({ collegeId });

  const facultyCount = (facultyData?.faculty ?? facultyData ?? []).length ?? 0;
  const studentCount = (studentsData?.students ?? studentsData ?? []).length ?? 0;
  const pendingCount = (pendingData?.requests ?? pendingData ?? []).length ?? 0;

  const highRisk = riskSummary?.high ?? riskSummary?.high_risk ?? 0;
  const mediumRisk = riskSummary?.medium ?? riskSummary?.medium_risk ?? 0;
  const lowRisk = riskSummary?.low ?? riskSummary?.low_risk ?? 0;
  const riskTotal = highRisk + mediumRisk + lowRisk;

  const learningSummary = learningData?.summary;

  return (
    <Stack spacing={3}>
      <DashboardWelcomeBanner
        roleLabel="College Admin"
        meta={
          college?.college_code
            ? `${college.college_name} · ${college.college_code}`
            : null
        }
        title={`Welcome back${user?.name ? `, ${user.name}` : ""}`}
        subtitle="Manage faculty, students, signup approvals, and college-wide AI insights."
      />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Total students"
            value={studentsLoading ? "…" : studentCount}
            helper="Active enrolled accounts"
            icon={SchoolOutlinedIcon}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Total faculty"
            value={facultyLoading ? "…" : facultyCount}
            helper="Active mentors & teachers"
            icon={PersonOutlinedIcon}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Pending approvals"
            value={pendingLoading ? "…" : pendingCount}
            helper="Awaiting review"
            icon={PendingActionsOutlinedIcon}
            accent={
              pendingCount > 0
                ? "var(--color-warning)"
                : "var(--palette-primary-blue)"
            }
            accentBg={
              pendingCount > 0
                ? "var(--color-warning-subtle)"
                : "var(--palette-primary-blue-10)"
            }
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="High risk students"
            value={riskLoading ? "…" : highRisk}
            helper="Flagged by Module 1"
            icon={WarningAmberOutlinedIcon}
            accent={
              highRisk > 0 ? "var(--color-error)" : "var(--color-success)"
            }
            accentBg={
              highRisk > 0
                ? "var(--color-error-subtle)"
                : "var(--color-success-subtle)"
            }
          />
        </Grid>
      </Grid>

      <Grid container spacing={2} alignItems="stretch">
        <Grid size={{ xs: 12, md: 6 }}>
          <DashboardSectionCard
            title="Module 1 — Risk distribution"
            subtitle="College-wide academic risk breakdown"
            linkTo="/college-admin/risk-prediction"
            linkLabel="Open Risk Prediction"
          >
            {riskLoading ? (
              <Stack alignItems="center" py={3}>
                <CircularProgress size={26} />
              </Stack>
            ) : riskTotal === 0 ? (
              <ReusableTypography color="tertiaryBlue">
                No risk evaluations yet. Faculty must enter academic metrics
                first.
              </ReusableTypography>
            ) : (
              <Stack spacing={2}>
                <DistributionBarRow
                  label="High risk"
                  count={highRisk}
                  total={riskTotal}
                  color="var(--color-error)"
                />
                <DistributionBarRow
                  label="Medium risk"
                  count={mediumRisk}
                  total={riskTotal}
                  color="var(--color-warning)"
                />
                <DistributionBarRow
                  label="Low risk"
                  count={lowRisk}
                  total={riskTotal}
                  color="var(--color-success)"
                />
              </Stack>
            )}
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <DashboardSectionCard
            title="Module 2 — Learning plan summary"
            subtitle="Students needing topic-level academic support"
            linkTo="/college-admin/learning"
            linkLabel="Open Learning Plan"
          >
            {learningLoading ? (
              <Stack alignItems="center" py={3}>
                <CircularProgress size={26} />
              </Stack>
            ) : (
              <Grid container spacing={1.5}>
                <Grid size={{ xs: 6 }}>
                  <Box
                    sx={{
                      p: 1.75,
                      borderRadius: "var(--radius-xl)",
                      bgcolor: "var(--palette-primary-blue-5)",
                      border: "1px solid var(--palette-primary-blue-10)",
                    }}
                  >
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      With weak topics
                    </ReusableTypography>
                    <ReusableTypography
                      fontWeight="semibold"
                      sx={{ fontSize: "1.375rem", color: "var(--color-warning)" }}
                    >
                      {learningSummary?.with_weak_topics ?? 0}
                    </ReusableTypography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Box
                    sx={{
                      p: 1.75,
                      borderRadius: "var(--radius-xl)",
                      bgcolor: "var(--palette-primary-blue-5)",
                      border: "1px solid var(--palette-primary-blue-10)",
                    }}
                  >
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      Critical weak areas
                    </ReusableTypography>
                    <ReusableTypography
                      fontWeight="semibold"
                      sx={{ fontSize: "1.375rem", color: "var(--color-error)" }}
                    >
                      {learningSummary?.critical ?? 0}
                    </ReusableTypography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Box
                    sx={{
                      p: 1.75,
                      borderRadius: "var(--radius-xl)",
                      bgcolor: "var(--palette-primary-blue-5)",
                      border: "1px solid var(--palette-primary-blue-10)",
                    }}
                  >
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      At risk + weak topics
                    </ReusableTypography>
                    <ReusableTypography
                      fontWeight="semibold"
                      sx={{ fontSize: "1.375rem", color: "var(--color-error)" }}
                    >
                      {learningSummary?.at_risk_with_weak_topics ?? 0}
                    </ReusableTypography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Box
                    sx={{
                      p: 1.75,
                      borderRadius: "var(--radius-xl)",
                      bgcolor: "var(--palette-primary-blue-5)",
                      border: "1px solid var(--palette-primary-blue-10)",
                    }}
                  >
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      Topic scores on file
                    </ReusableTypography>
                    <ReusableTypography
                      fontWeight="semibold"
                      sx={{
                        fontSize: "1.375rem",
                        color: "var(--palette-primary-blue)",
                      }}
                    >
                      {learningSummary?.with_data ?? 0}
                    </ReusableTypography>
                  </Box>
                </Grid>
              </Grid>
            )}
          </DashboardSectionCard>
        </Grid>
      </Grid>

      <DashboardSectionCard
        title="Quick actions"
        subtitle="Jump directly to college administration tools"
      >
        <Grid container spacing={1.5}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <QuickActionTile
              to="/college-admin/pending-requests"
              icon={PendingActionsOutlinedIcon}
              title="Pending requests"
              description="Approve or reject new signups"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <QuickActionTile
              to="/college-admin/faculty"
              icon={PersonOutlinedIcon}
              title="Manage faculty"
              description="Add or edit faculty & departments"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <QuickActionTile
              to="/college-admin/students"
              icon={SchoolOutlinedIcon}
              title="Manage students"
              description="View students and mentor assignments"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <QuickActionTile
              to="/college-admin/risk-prediction"
              icon={WarningAmberOutlinedIcon}
              title="Risk prediction"
              description="Monitor high and medium risk students"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <QuickActionTile
              to="/college-admin/learning"
              icon={AutoStoriesOutlinedIcon}
              title="Learning plan"
              description="Review weak topics & recommendations"
            />
          </Grid>
        </Grid>
      </DashboardSectionCard>
    </Stack>
  );
};

export default CollegeAdminOverview;
