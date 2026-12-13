import { CircularProgress, Grid, Stack } from "@mui/material";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import GradeOutlinedIcon from "@mui/icons-material/GradeOutlined";
import PendingActionsOutlinedIcon from "@mui/icons-material/PendingActionsOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";

import { ReusableTypography } from "@components";
import useAuth from "@/hooks/useAuth";
import useCollege from "@/hooks/useCollege";
import useCollegeStudents from "@/hooks/useCollegeStudents";
import { useLearningDashboard } from "@/hooks/useLearning";
import { usePendingSignups } from "@/hooks/usePendingSignups";
import { useRiskDashboard } from "@/hooks/useRiskPrediction";
import SeverityBadge from "@/pages/user-roles/common/learning/SeverityBadge";
import RiskLevelBadge from "@/pages/user-roles/common/student-profile/risk/RiskLevelBadge";
import { normalizeCollegeId } from "@/utils/college-admin/facultyMentorOptions";
import {
  DashboardKpiCard,
  DashboardSectionCard,
  DashboardWelcomeBanner,
  DistributionBarRow,
  QuickActionTile,
} from "@/pages/user-roles/common/dashboard/DashboardWidgets";

const FacultyOverview = () => {
  const { user } = useAuth();
  const collegeId = normalizeCollegeId(user?.college_id);
  const facultyId = user?.id;

  const { data: collegeData } = useCollege(collegeId);
  const college = collegeData?.college ?? collegeData;
  const collegeCode = college?.college_code ?? user?.college_code;

  const { data: menteesData, isPending: menteesLoading } = useCollegeStudents(
    collegeId,
    collegeCode,
    facultyId,
  );
  const { data: pendingData, isPending: pendingLoading } = usePendingSignups(
    collegeId,
    { role: "student" },
  );
  const { data: riskSummary, isPending: riskLoading } = useRiskDashboard({
    collegeId,
    mentorId: facultyId,
  });
  const { data: learningData, isPending: learningLoading } =
    useLearningDashboard({ collegeId, mentorId: facultyId });

  const menteeCount = (menteesData?.students ?? menteesData ?? []).length ?? 0;
  const pendingCount = (pendingData?.requests ?? pendingData ?? []).length ?? 0;

  const highRisk = riskSummary?.high ?? riskSummary?.high_risk ?? 0;
  const mediumRisk = riskSummary?.medium ?? riskSummary?.medium_risk ?? 0;
  const lowRisk = riskSummary?.low ?? riskSummary?.low_risk ?? 0;
  const riskTotal = highRisk + mediumRisk + lowRisk;

  const learningStudents = learningData?.students ?? [];
  const priorityMentees = learningStudents
    .filter((item) => item.weak_topic_count > 0 || item.at_risk)
    .slice(0, 4);

  return (
    <Stack spacing={3}>
      <DashboardWelcomeBanner
        roleLabel="Faculty Mentor"
        meta={
          college?.college_code
            ? `${college.college_name} · ${college.college_code}`
            : null
        }
        title={`Welcome back${user?.name ? `, ${user.name}` : ""}`}
        subtitle="Track your mentees' attendance, marks, risk predictions, and personalized learning plans."
      />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Assigned mentees"
            value={menteesLoading ? "…" : menteeCount}
            helper="Students under your mentorship"
            icon={SchoolOutlinedIcon}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Pending student requests"
            value={pendingLoading ? "…" : pendingCount}
            helper="Awaiting signup approval"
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
            label="High risk mentees"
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
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Mentees with weak topics"
            value={
              learningLoading
                ? "…"
                : (learningData?.summary?.with_weak_topics ?? 0)
            }
            helper="Flagged by Module 2"
            icon={AutoStoriesOutlinedIcon}
            accent="var(--color-warning)"
            accentBg="var(--color-warning-subtle)"
          />
        </Grid>
      </Grid>

      <Grid container spacing={2} alignItems="stretch">
        <Grid size={{ xs: 12, md: 7 }}>
          <DashboardSectionCard
            title="Mentees needing attention"
            subtitle="Prioritized by risk level and weakest topic"
            linkTo="/faculty/learning"
            linkLabel="Open Learning Plan"
          >
            {learningLoading ? (
              <Stack alignItems="center" py={3}>
                <CircularProgress size={26} />
              </Stack>
            ) : priorityMentees.length === 0 ? (
              <ReusableTypography color="tertiaryBlue">
                No mentees currently flagged with weak topics or elevated risk.
              </ReusableTypography>
            ) : (
              <Stack spacing={1.25}>
                {priorityMentees.map((student) => (
                  <Stack
                    key={student.student_id}
                    direction={{ xs: "column", sm: "row" }}
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    justifyContent="space-between"
                    spacing={1.5}
                    sx={{
                      p: 1.75,
                      borderRadius: "var(--radius-xl)",
                      border: "1px solid var(--palette-primary-blue-20)",
                      bgcolor: "var(--palette-primary-blue-5)",
                    }}
                  >
                    <Stack spacing={0.25} sx={{ minWidth: 0 }}>
                      <ReusableTypography fontWeight="semibold" color="secondaryDark">
                        {student.name}
                      </ReusableTypography>
                      <ReusableTypography variant="caption" color="tertiaryBlue">
                        {student.roll_no ?? "—"}
                        {student.top_weak_topic
                          ? ` · Top weak: ${student.top_weak_topic} (${student.top_weak_subject})`
                          : ""}
                      </ReusableTypography>
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                      {student.top_severity ? (
                        <SeverityBadge severity={student.top_severity} />
                      ) : null}
                      {student.risk_level ? (
                        <RiskLevelBadge level={student.risk_level} />
                      ) : null}
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            )}
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <DashboardSectionCard
            title="Mentee risk distribution"
            subtitle="Module 1 predictions for your mentees"
            linkTo="/faculty/risk-prediction"
            linkLabel="Open Risk Prediction"
          >
            {riskLoading ? (
              <Stack alignItems="center" py={3}>
                <CircularProgress size={26} />
              </Stack>
            ) : riskTotal === 0 ? (
              <ReusableTypography color="tertiaryBlue">
                Enter attendance and marks under Academic data to generate risk
                scores.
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
      </Grid>

      <DashboardSectionCard
        title="Quick actions"
        subtitle="Common faculty workflows"
      >
        <Grid container spacing={1.5}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <QuickActionTile
              to="/faculty/marks"
              icon={GradeOutlinedIcon}
              title="Enter marks"
              description="Record subject-wise marks for students"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <QuickActionTile
              to="/faculty/academic-data"
              icon={BarChartOutlinedIcon}
              title="Academic data"
              description="Update attendance and assignment metrics"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <QuickActionTile
              to="/faculty/students"
              icon={SchoolOutlinedIcon}
              title="My mentees"
              description="View your assigned student list"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <QuickActionTile
              to="/faculty/risk-prediction"
              icon={WarningAmberOutlinedIcon}
              title="Risk prediction"
              description="Inspect mentee risk scores & factors"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <QuickActionTile
              to="/faculty/learning"
              icon={AutoStoriesOutlinedIcon}
              title="Learning plan"
              description="Review weak topics & run analysis"
            />
          </Grid>
        </Grid>
      </DashboardSectionCard>
    </Stack>
  );
};

export default FacultyOverview;
