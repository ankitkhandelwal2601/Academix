import { Box, CircularProgress, Grid, Stack } from "@mui/material";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import MemoryOutlinedIcon from "@mui/icons-material/MemoryOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import { useQuery } from "@tanstack/react-query";

import { ReusableTypography } from "@components";
import useAuth from "@/hooks/useAuth";
import axiosInstance from "@/services/axiosInstance";
import {
  DashboardKpiCard,
  DashboardSectionCard,
  DashboardWelcomeBanner,
  QuickActionTile,
} from "@/pages/user-roles/common/dashboard/DashboardWidgets";

const fetchPlatformHealth = async () => {
  const { data } = await axiosInstance.get("/api/health");
  return data;
};

const StatusPill = ({ active }) => (
  <Box
    component="span"
    sx={{
      display: "inline-flex",
      alignItems: "center",
      gap: 0.6,
      px: 1.25,
      py: 0.35,
      borderRadius: "var(--radius-3xl)",
      bgcolor: active ? "var(--color-success-subtle)" : "var(--color-error-subtle)",
      border: `1px solid ${active ? "var(--color-success)" : "var(--color-error)"}`,
    }}
  >
    <Box
      sx={{
        width: 7,
        height: 7,
        borderRadius: "50%",
        bgcolor: active ? "var(--color-success)" : "var(--color-error)",
      }}
    />
    <ReusableTypography
      variant="caption"
      fontWeight="semibold"
      sx={{ color: active ? "var(--color-success)" : "var(--color-error)" }}
    >
      {active ? "Active" : "Inactive"}
    </ReusableTypography>
  </Box>
);

const SuperAdminOverview = () => {
  const { user } = useAuth();
  const { data: health, isPending, isError } = useQuery({
    queryKey: ["platform", "health"],
    queryFn: fetchPlatformHealth,
    retry: false,
  });

  const colleges = health?.colleges ?? [];
  const isOnline = !isError && health?.status === "ok";

  return (
    <Stack spacing={3}>
      <DashboardWelcomeBanner
        roleLabel="Super Admin"
        title={`Welcome back${user?.name ? `, ${user.name}` : ""}`}
        subtitle="Platform-wide health, registered colleges, and active AI intelligence modules."
      />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Active colleges"
            value={isPending ? "…" : colleges.length}
            helper="Onboarded institutions"
            icon={SchoolOutlinedIcon}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Backend status"
            value={isPending ? "…" : isOnline ? "Online" : "Offline"}
            helper="Flask API & SQLite"
            icon={CheckCircleOutlineOutlinedIcon}
            accent={isOnline ? "var(--color-success)" : "var(--color-error)"}
            accentBg={
              isOnline ? "var(--color-success-subtle)" : "var(--color-error-subtle)"
            }
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="AI engines"
            value="2 Active"
            helper="Risk Prediction & Learning"
            icon={MemoryOutlinedIcon}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="College codes"
            value={isPending ? "…" : (health?.active_college_codes?.length ?? 0)}
            helper="Enabled for registration"
            icon={AutoStoriesOutlinedIcon}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2} alignItems="stretch">
        <Grid size={{ xs: 12, md: 7 }}>
          <DashboardSectionCard
            title="Active colleges"
            subtitle="Institutions currently active on the Academix platform"
          >
            {isPending ? (
              <Stack alignItems="center" py={4}>
                <CircularProgress size={28} />
              </Stack>
            ) : isError ? (
              <ReusableTypography color="tertiaryBlue">
                Unable to reach the backend health endpoint.
              </ReusableTypography>
            ) : colleges.length === 0 ? (
              <ReusableTypography color="tertiaryBlue">
                No active colleges found yet.
              </ReusableTypography>
            ) : (
              <Stack spacing={1.25}>
                {colleges.map((college) => (
                  <Stack
                    key={college.college_code}
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={2}
                    sx={{
                      p: 1.75,
                      borderRadius: "var(--radius-xl)",
                      border: "1px solid var(--palette-primary-blue-20)",
                      bgcolor: "var(--palette-primary-blue-5)",
                    }}
                  >
                    <Stack spacing={0.25} sx={{ minWidth: 0 }}>
                      <ReusableTypography fontWeight="semibold" color="secondaryDark">
                        {college.college_name}
                      </ReusableTypography>
                      <ReusableTypography variant="caption" color="tertiaryBlue">
                        Code: {college.college_code}
                      </ReusableTypography>
                    </Stack>
                    <StatusPill active={college.status === "active"} />
                  </Stack>
                ))}
              </Stack>
            )}
          </DashboardSectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <DashboardSectionCard
            title="Platform modules & shortcuts"
            subtitle="Active AI pipelines and administration links"
          >
            <Stack spacing={1.5}>
              <Box
                sx={{
                  p: 1.75,
                  borderRadius: "var(--radius-xl)",
                  border: "1px solid var(--palette-primary-blue-20)",
                  bgcolor: "var(--palette-primary-blue-5)",
                }}
              >
                <Stack direction="row" spacing={1.25} alignItems="flex-start">
                  <WarningAmberOutlinedIcon
                    sx={{ fontSize: 20, color: "var(--palette-primary-blue)", mt: 0.2 }}
                  />
                  <Stack spacing={0.25}>
                    <ReusableTypography fontWeight="semibold" color="secondaryDark">
                      Module 1 — Risk Prediction
                    </ReusableTypography>
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      Random Forest classifier with institutional policy floors.
                    </ReusableTypography>
                  </Stack>
                </Stack>
              </Box>

              <Box
                sx={{
                  p: 1.75,
                  borderRadius: "var(--radius-xl)",
                  border: "1px solid var(--palette-primary-blue-20)",
                  bgcolor: "var(--palette-primary-blue-5)",
                }}
              >
                <Stack direction="row" spacing={1.25} alignItems="flex-start">
                  <AutoStoriesOutlinedIcon
                    sx={{ fontSize: 20, color: "var(--palette-primary-blue)", mt: 0.2 }}
                  />
                  <Stack spacing={0.25}>
                    <ReusableTypography fontWeight="semibold" color="secondaryDark">
                      Module 2 — Learning Recommendation
                    </ReusableTypography>
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      K-Means learner profiling and weak-topic study plans.
                    </ReusableTypography>
                  </Stack>
                </Stack>
              </Box>

              <QuickActionTile
                to="/super-admin/settings"
                icon={SettingsOutlinedIcon}
                title="Platform settings"
                description="Review super admin account and preferences"
              />
            </Stack>
          </DashboardSectionCard>
        </Grid>
      </Grid>
    </Stack>
  );
};

export default SuperAdminOverview;
