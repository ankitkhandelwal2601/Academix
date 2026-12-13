import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  Drawer,
  Grid,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import TagOutlinedIcon from "@mui/icons-material/TagOutlined";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  ReusableButton,
  ReusableDropdown,
  ReusableTextField,
  ReusableTypography,
} from "@components";
import {
  DashboardKpiCard,
  DashboardSectionCard,
  DashboardWelcomeBanner,
} from "@/pages/user-roles/common/dashboard/DashboardWidgets";
import {
  createSuperAdminCollege,
  fetchSuperAdminColleges,
  updateSuperAdminCollegeStatus,
} from "@/services/collegeService";

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

const INITIAL_STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

const StatusPill = ({ status }) => {
  const isActive = status === "active";
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.6,
        px: 1.25,
        py: 0.35,
        borderRadius: "var(--radius-3xl)",
        bgcolor: isActive
          ? "var(--color-success-subtle)"
          : "var(--color-error-subtle)",
        border: `1px solid ${
          isActive ? "var(--color-success)" : "var(--color-error)"
        }`,
      }}
    >
      <Box
        sx={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          bgcolor: isActive ? "var(--color-success)" : "var(--color-error)",
        }}
      />
      <ReusableTypography
        variant="caption"
        fontWeight="semibold"
        sx={{
          color: isActive ? "var(--color-success)" : "var(--color-error)",
        }}
      >
        {isActive ? "Active" : "Suspended"}
      </ReusableTypography>
    </Box>
  );
};

const formatDate = (value) => {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const SuperAdminColleges = () => {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [formState, setFormState] = useState({
    collegeName: "",
    collegeCode: "",
    status: "active",
  });
  const [formError, setFormError] = useState(null);
  const [bannerFeedback, setBannerFeedback] = useState(null);

  const {
    data: colleges = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ["super-admin", "colleges"],
    queryFn: fetchSuperAdminColleges,
  });

  const createMutation = useMutation({
    mutationFn: createSuperAdminCollege,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["super-admin", "colleges"] });
      queryClient.invalidateQueries({ queryKey: ["platform", "health"] });
      setDrawerOpen(false);
      setFormState({ collegeName: "", collegeCode: "", status: "active" });
      setFormError(null);
      setBannerFeedback({
        severity: "success",
        message: `College "${created?.college_name ?? "New college"}" added successfully.`,
      });
    },
    onError: (err) => {
      setFormError(
        err?.response?.data?.error ??
          "Failed to create college. Please try again.",
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ collegeId, status }) =>
      updateSuperAdminCollegeStatus(collegeId, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["super-admin", "colleges"] });
      queryClient.invalidateQueries({ queryKey: ["platform", "health"] });
      setBannerFeedback({
        severity: "success",
        message: `College status updated to ${variables.status}.`,
      });
    },
    onError: (err) => {
      setBannerFeedback({
        severity: "error",
        message:
          err?.response?.data?.error ??
          "Unable to update college status. Please restart the backend if needed.",
      });
    },
  });

  const filteredColleges = useMemo(() => {
    const query = search.trim().toLowerCase();
    return colleges.filter((college) => {
      const matchesStatus =
        statusFilter === "all" || college.status === statusFilter;
      const matchesQuery =
        !query ||
        college.college_name?.toLowerCase().includes(query) ||
        college.college_code?.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [colleges, search, statusFilter]);

  const stats = useMemo(() => {
    const active = colleges.filter((c) => c.status === "active").length;
    const suspended = colleges.filter((c) => c.status === "suspended").length;
    const totalUsers = colleges.reduce(
      (sum, c) => sum + (Number(c.total_users) || 0),
      0,
    );
    return { total: colleges.length, active, suspended, totalUsers };
  }, [colleges]);

  const handleCreateSubmit = (event) => {
    event.preventDefault();
    if (!formState.collegeName.trim()) {
      setFormError("Please enter a college name.");
      return;
    }
    if (!formState.collegeCode.trim()) {
      setFormError("Please enter a unique college code.");
      return;
    }
    setFormError(null);
    createMutation.mutate(formState);
  };

  return (
    <Stack spacing={3}>
      <DashboardWelcomeBanner
        roleLabel="Super Admin"
        title="Colleges"
        subtitle="Onboard institutions, manage registration codes, and monitor college status across Academix."
        action={
          <ReusableButton
            text="Add college"
            startIcon={<AddOutlinedIcon />}
            variant="contained"
            color="var(--palette-primary-blue)"
            onClick={() => {
              setFormError(null);
              setDrawerOpen(true);
            }}
          />
        }
      />

      {bannerFeedback ? (
        <Alert
          severity={bannerFeedback.severity}
          onClose={() => setBannerFeedback(null)}
          sx={{ borderRadius: "var(--radius-xl)" }}
        >
          {bannerFeedback.message}
        </Alert>
      ) : null}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Total colleges"
            value={isPending ? "…" : stats.total}
            helper="Registered institutions"
            icon={SchoolOutlinedIcon}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Active colleges"
            value={isPending ? "…" : stats.active}
            helper="Open for user signups"
            icon={CheckCircleOutlinedIcon}
            accent="var(--color-success)"
            accentBg="var(--color-success-subtle)"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Suspended"
            value={isPending ? "…" : stats.suspended}
            helper="Paused institutions"
            icon={BlockOutlinedIcon}
            accent="var(--color-error)"
            accentBg="var(--color-error-subtle)"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardKpiCard
            label="Total users"
            value={isPending ? "…" : stats.totalUsers}
            helper="Admins, faculty & students"
            icon={GroupsOutlinedIcon}
          />
        </Grid>
      </Grid>

      <DashboardSectionCard
        title="Registered colleges"
        subtitle="Search institutions by name or code, or toggle their active status."
      >
        <Stack spacing={2.5}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            alignItems={{ xs: "stretch", sm: "center" }}
            justifyContent="space-between"
          >
            <ReusableTextField
              width={{ xs: "100%", sm: "340px" }}
              placeholder="Search by college name or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={<SearchOutlinedIcon />}
            />
            <ReusableDropdown
              width={{ xs: "100%", sm: "200px" }}
              value={statusFilter}
              options={STATUS_FILTER_OPTIONS}
              onChange={(e) => setStatusFilter(e.target.value)}
            />
          </Stack>

          {isPending ? (
            <Stack alignItems="center" py={5}>
              <CircularProgress size={30} />
            </Stack>
          ) : isError ? (
            <Alert severity="error" sx={{ borderRadius: "var(--radius-xl)" }}>
              Unable to load colleges. Please check that the backend server is
              running.
            </Alert>
          ) : filteredColleges.length === 0 ? (
            <Box
              sx={{
                py: 5,
                textAlign: "center",
                borderRadius: "var(--radius-xl)",
                bgcolor: "var(--palette-primary-blue-5)",
                border: "1px dashed var(--palette-primary-blue-20)",
              }}
            >
              <ReusableTypography
                fontWeight="semibold"
                color="secondaryDark"
              >
                No colleges match your filters
              </ReusableTypography>
              <ReusableTypography
                variant="caption"
                color="tertiaryBlue"
                sx={{ display: "block", mt: 0.5 }}
              >
                Try adjusting your search or add a new institution.
              </ReusableTypography>
            </Box>
          ) : (
            <TableContainer
              sx={{
                borderRadius: "var(--radius-xl)",
                border: "1px solid var(--palette-primary-blue-20)",
                overflowX: "auto",
              }}
            >
              <Table>
                <TableHead>
                  <TableRow
                    sx={{ bgcolor: "var(--palette-primary-blue-10)" }}
                  >
                    <TableCell>
                      <ReusableTypography
                        variant="caption"
                        fontWeight="semibold"
                        color="secondaryDark"
                      >
                        College
                      </ReusableTypography>
                    </TableCell>
                    <TableCell>
                      <ReusableTypography
                        variant="caption"
                        fontWeight="semibold"
                        color="secondaryDark"
                      >
                        Code
                      </ReusableTypography>
                    </TableCell>
                    <TableCell>
                      <ReusableTypography
                        variant="caption"
                        fontWeight="semibold"
                        color="secondaryDark"
                      >
                        Users
                      </ReusableTypography>
                    </TableCell>
                    <TableCell>
                      <ReusableTypography
                        variant="caption"
                        fontWeight="semibold"
                        color="secondaryDark"
                      >
                        Status
                      </ReusableTypography>
                    </TableCell>
                    <TableCell>
                      <ReusableTypography
                        variant="caption"
                        fontWeight="semibold"
                        color="secondaryDark"
                      >
                        Created
                      </ReusableTypography>
                    </TableCell>
                    <TableCell align="right">
                      <ReusableTypography
                        variant="caption"
                        fontWeight="semibold"
                        color="secondaryDark"
                      >
                        Action
                      </ReusableTypography>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredColleges.map((college) => {
                    const nextStatus =
                      college.status === "active" ? "suspended" : "active";
                    return (
                      <TableRow
                        key={college.college_id ?? college.college_code}
                        hover
                        sx={{
                          "&:last-child td": { borderBottom: 0 },
                        }}
                      >
                        <TableCell>
                          <ReusableTypography
                            fontWeight="semibold"
                            color="secondaryDark"
                          >
                            {college.college_name}
                          </ReusableTypography>
                        </TableCell>
                        <TableCell>
                          <Box
                            component="span"
                            sx={{
                              px: 1.25,
                              py: 0.4,
                              borderRadius: "var(--radius-lg)",
                              bgcolor: "var(--palette-primary-blue-10)",
                              color: "var(--palette-primary-blue)",
                              fontWeight: 600,
                              fontSize: "0.8125rem",
                              letterSpacing: "0.04em",
                            }}
                          >
                            {college.college_code}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <ReusableTypography
                            variant="caption"
                            color="tertiaryBlue"
                          >
                            {college.total_users ?? 0} total (
                            {college.faculty_count ?? 0} faculty,{" "}
                            {college.student_count ?? 0} students)
                          </ReusableTypography>
                        </TableCell>
                        <TableCell>
                          <StatusPill status={college.status} />
                        </TableCell>
                        <TableCell>
                          <ReusableTypography
                            variant="caption"
                            color="tertiaryBlue"
                          >
                            {formatDate(college.created_at)}
                          </ReusableTypography>
                        </TableCell>
                        <TableCell align="right">
                          <ReusableButton
                            size="small"
                            variant="outlined"
                            text={
                              college.status === "active"
                                ? "Suspend"
                                : "Activate"
                            }
                            color={
                              college.status === "active"
                                ? "var(--palette-error)"
                                : "var(--palette-primary-blue)"
                            }
                            borderColor={
                              college.status === "active"
                                ? "var(--palette-error)"
                                : "var(--palette-primary-blue)"
                            }
                            disabled={statusMutation.isPending}
                            onClick={() =>
                              statusMutation.mutate({
                                collegeId: college.college_id,
                                status: nextStatus,
                              })
                            }
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Stack>
      </DashboardSectionCard>

      {/* Add College Drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: "100%", sm: 440 },
            p: 3,
            bgcolor: "var(--color-white)",
          },
        }}
      >
        <Stack
          component="form"
          onSubmit={handleCreateSubmit}
          spacing={2.5}
          sx={{ height: "100%" }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            <Stack spacing={0.25}>
              <ReusableTypography
                fontWeight="semibold"
                color="secondaryDark"
                sx={{ fontSize: "1.125rem" }}
              >
                Add new college
              </ReusableTypography>
              <ReusableTypography variant="caption" color="tertiaryBlue">
                Create an institution and generate its registration code.
              </ReusableTypography>
            </Stack>
            <IconButton
              aria-label="Close drawer"
              onClick={() => setDrawerOpen(false)}
            >
              <CloseOutlinedIcon fontSize="small" />
            </IconButton>
          </Stack>

          {formError ? (
            <Alert severity="error" sx={{ borderRadius: "var(--radius-xl)" }}>
              {formError}
            </Alert>
          ) : null}

          <Stack spacing={0.75}>
            <ReusableTypography
              variant="caption"
              fontWeight="semibold"
              color="secondaryDark"
            >
              College name
            </ReusableTypography>
            <ReusableTextField
              width="100%"
              placeholder="e.g., National Institute of Technology"
              value={formState.collegeName}
              onChange={(e) =>
                setFormState((prev) => ({
                  ...prev,
                  collegeName: e.target.value,
                }))
              }
              icon={<SchoolOutlinedIcon />}
            />
          </Stack>

          <Stack spacing={0.75}>
            <ReusableTypography
              variant="caption"
              fontWeight="semibold"
              color="secondaryDark"
            >
              College code
            </ReusableTypography>
            <ReusableTextField
              width="100%"
              placeholder="e.g., NIT2026"
              value={formState.collegeCode}
              onChange={(e) =>
                setFormState((prev) => ({
                  ...prev,
                  collegeCode: e.target.value.toUpperCase(),
                }))
              }
              icon={<TagOutlinedIcon />}
            />
            <ReusableTypography variant="caption" color="tertiaryBlue">
              Students and faculty use this code during signup.
            </ReusableTypography>
          </Stack>

          <Stack spacing={0.75}>
            <ReusableTypography
              variant="caption"
              fontWeight="semibold"
              color="secondaryDark"
            >
              Initial status
            </ReusableTypography>
            <ReusableDropdown
              width="100%"
              value={formState.status}
              options={INITIAL_STATUS_OPTIONS}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, status: e.target.value }))
              }
            />
          </Stack>

          <Box sx={{ flex: 1 }} />

          <Stack direction="row" spacing={1.5} justifyContent="flex-end">
            <ReusableButton
              text="Cancel"
              variant="outlined"
              color="var(--palette-secondary-dark)"
              borderColor="var(--palette-primary-blue-20)"
              onClick={() => setDrawerOpen(false)}
            />
            <ReusableButton
              type="submit"
              text="Create college"
              variant="contained"
              color="var(--palette-primary-blue)"
              loading={createMutation.isPending}
            />
          </Stack>
        </Stack>
      </Drawer>
    </Stack>
  );
};

export default SuperAdminColleges;
