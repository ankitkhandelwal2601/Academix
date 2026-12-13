import { Grid, Stack } from "@mui/material";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import GradeOutlinedIcon from "@mui/icons-material/GradeOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";

import { ReusableTypography } from "@components";
import useAuth from "@/hooks/useAuth";
import { useStudentLearning } from "@/hooks/useLearning";
import { useStudentRisk } from "@/hooks/useRiskPrediction";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import SeverityBadge from "@/pages/user-roles/common/learning/SeverityBadge";
import { formatPercent } from "@/pages/user-roles/common/learning/learningUtils";
import RiskLevelBadge from "@/pages/user-roles/common/student-profile/risk/RiskLevelBadge";
import { riskLevelColors } from "@/pages/user-roles/common/student-profile/risk/riskUtils";
import { normalizeCollegeId } from "@/utils/college-admin/facultyMentorOptions";
import {
  DashboardKpiCard,
  DashboardSectionCard,
  DashboardWelcomeBanner,
  QuickActionTile,
} from "@/pages/user-roles/common/dashboard/DashboardWidgets";

const StudentOverview = () => {
  const { user } = useAuth();
  const collegeId = normalizeCollegeId(user?.college_id);

  const { data: profile } = useStudentProfile(user?.id, collegeId);
  const { data: personalRisk, isError: riskMissing } = useStudentRisk(user?.id);
  const { data: learning, isError: learningError } = useStudentLearning(user?.id);

  const riskColors = riskLevelColors(personalRisk?.risk_level);
  const weakTopics = learning?.weak_topics ?? [];
  const topTopic = weakTopics[0];
  const topSubject = learning?.weak_subject_details?.[0];
  const identityMeta = [
    profile?.roll_no ? `Roll No: ${profile.roll_no}` : null,
    profile?.college_code ? `College: ${profile.college_code}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Stack spacing={3}>
      <DashboardWelcomeBanner
        roleLabel="Student"
        meta={identityMeta || null}
        title={`Welcome back${user?.name ? `, ${user.name}` : ""}`}
        subtitle="Your academic risk prediction, personalized learning plan, and progress at a glance."
      />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Risk score"
            value={
              riskMissing || personalRisk?.risk_score == null
                ? "—"
                : `${personalRisk.risk_score}%`
            }
            helper={
              riskMissing
                ? "Pending faculty data"
                : `${personalRisk?.risk_level ?? "—"} risk level`
            }
            icon={WarningAmberOutlinedIcon}
            accent={
              riskMissing ? "var(--palette-primary-blue)" : riskColors.main
            }
            accentBg={
              riskMissing
                ? "var(--palette-primary-blue-10)"
                : riskColors.track
            }
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Attendance"
            value={personalRisk?.factors?.attendance ?? "—"}
            helper="Current term attendance"
            icon={BarChartOutlinedIcon}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Average marks"
            value={
              personalRisk?.factors?.avg_marks != null
                ? `${personalRisk.factors.avg_marks}%`
                : "—"
            }
            helper="Across enrolled subjects"
            icon={GradeOutlinedIcon}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Weak topics"
            value={learning?.has_data ? weakTopics.length : "—"}
            helper={
              learning?.learning_profile?.label ?? "Module 2 learning engine"
            }
            icon={AutoStoriesOutlinedIcon}
            accent={
              weakTopics.length > 0
                ? "var(--color-warning)"
                : "var(--color-success)"
            }
            accentBg={
              weakTopics.length > 0
                ? "var(--color-warning-subtle)"
                : "var(--color-success-subtle)"
            }
          />
        </Grid>
      </Grid>

      <Grid container spacing={2} alignItems="stretch">
        <Grid size={{ xs: 12, md: 6 }}>
          <DashboardSectionCard
            title="Module 1 — Risk prediction"
            subtitle="Automated academic risk evaluation"
            linkTo="/student/profile/risk-prediction"
            linkLabel="Open Risk Prediction"
          >
            {riskMissing ? (
              <ReusableTypography color="tertiaryBlue">
                Ask your mentor faculty to enter your attendance, marks, and
                assignment data.
              </ReusableTypography>
            ) : (
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                  <ReusableTypography
                    fontWeight="semibold"
                    color="secondaryDark"
                    sx={{ fontSize: "1.375rem" }}
                  >
                    {personalRisk?.risk_score ?? "—"}%
                  </ReusableTypography>
                  <RiskLevelBadge level={personalRisk?.risk_level} />
                </Stack>
                {personalRisk?.ai_actions?.[0] ? (
                  <ReusableTypography variant="body" color="tertiaryBlue">
                    Top recommendation: {personalRisk.ai_actions[0]}
                  </ReusableTypography>
                ) : null}
              </Stack>
            )}
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <DashboardSectionCard
            title="Module 2 — Learning recommendation"
            subtitle="Weakest areas to focus on first"
            linkTo="/student/learning"
            linkLabel="Open Learning Plan"
          >
            {learningError ? (
              <ReusableTypography color="tertiaryBlue">
                Your learning recommendations could not be loaded.
              </ReusableTypography>
            ) : !learning?.has_data ? (
              <ReusableTypography color="tertiaryBlue">
                No topic-level scores recorded yet.
              </ReusableTypography>
            ) : !topTopic ? (
              <ReusableTypography color="tertiaryBlue">
                No weak topics detected. Keep up the great work!
              </ReusableTypography>
            ) : (
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={3} flexWrap="wrap" rowGap={1}>
                  <Stack spacing={0.25}>
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      Top weak subject
                    </ReusableTypography>
                    <ReusableTypography fontWeight="semibold" color="secondaryDark">
                      {topSubject?.subject ?? topTopic.subject}
                    </ReusableTypography>
                  </Stack>
                  <Stack spacing={0.25}>
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      Top weak topic
                    </ReusableTypography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <ReusableTypography fontWeight="semibold" color="secondaryDark">
                        {topTopic.topic} ({formatPercent(topTopic.score)})
                      </ReusableTypography>
                      <SeverityBadge severity={topTopic.severity} />
                    </Stack>
                  </Stack>
                </Stack>
                {learning?.learning_profile?.label ? (
                  <ReusableTypography variant="caption" color="tertiaryBlue">
                    Learner profile: {learning.learning_profile.label}
                  </ReusableTypography>
                ) : null}
              </Stack>
            )}
          </DashboardSectionCard>
        </Grid>
      </Grid>

      <DashboardSectionCard
        title="Quick links"
        subtitle="Navigate to your academic tools"
      >
        <Grid container spacing={1.5}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <QuickActionTile
              to="/student/profile"
              icon={AccountCircleOutlinedIcon}
              title="My profile"
              description="View academic details"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <QuickActionTile
              to="/student/profile/risk-prediction"
              icon={WarningAmberOutlinedIcon}
              title="Risk prediction"
              description="Score & factor breakdown"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <QuickActionTile
              to="/student/learning"
              icon={AutoStoriesOutlinedIcon}
              title="Learning plan"
              description="Topics, videos & study plan"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <QuickActionTile
              to="/student/settings"
              icon={SettingsOutlinedIcon}
              title="Settings"
              description="Account preferences"
            />
          </Grid>
        </Grid>
      </DashboardSectionCard>
    </Stack>
  );
};

export default StudentOverview;
