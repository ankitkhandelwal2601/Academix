import { useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  CircularProgress,
  Grid,
  Stack,
} from "@mui/material";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PendingActionsOutlinedIcon from "@mui/icons-material/PendingActionsOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";

import {
  ReusableButton,
  ReusableChip,
  ReusableTextField,
  ReusableTypography,
} from "@components";
import useAuth from "@/hooks/useAuth";
import {
  usePendingSignups,
  useSignupApprovalActions,
} from "@/hooks/usePendingSignups";
import {
  DashboardKpiCard,
  DashboardSectionCard,
  DashboardWelcomeBanner,
} from "@/pages/user-roles/common/dashboard/DashboardWidgets";
import { normalizeCollegeId } from "@/utils/college-admin/facultyMentorOptions";

const getInitials = (name) => {
  if (!name) return "S";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
};

const PendingStudentCard = ({
  request,
  onApprove,
  onReject,
  isApproving,
  isRejecting,
  busyUserId,
}) => {
  const isBusy = busyUserId === request.id && (isApproving || isRejecting);

  return (
    <Box
      sx={{
        width: "100%",
        bgcolor: "var(--palette-primary-blue-5)",
        border: "1px solid var(--palette-primary-blue-20)",
        borderRadius: "var(--radius-xl)",
        p: 2,
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "flex-start", sm: "center" },
        justifyContent: "space-between",
        gap: 2,
      }}
    >
      <Stack direction="row" spacing={1.75} alignItems="center" sx={{ minWidth: 0 }}>
        <Avatar
          src={request.profile_picture ?? undefined}
          alt={request.name}
          sx={{
            width: 46,
            height: 46,
            bgcolor: "var(--palette-primary-blue)",
            color: "var(--color-white)",
            fontWeight: 600,
            fontSize: "0.95rem",
            flexShrink: 0,
          }}
        >
          {getInitials(request.name)}
        </Avatar>

        <Stack spacing={0.4} sx={{ minWidth: 0 }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <ReusableTypography fontWeight="semibold" color="secondaryDark">
              {request.name}
            </ReusableTypography>
            <ReusableChip label="Pending" height={22} />
          </Stack>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={{ xs: 0.25, sm: 2 }}
            alignItems={{ xs: "flex-start", sm: "center" }}
          >
            <Stack direction="row" spacing={0.5} alignItems="center">
              <EmailOutlinedIcon
                sx={{ fontSize: 15, color: "var(--palette-primary-blue)" }}
              />
              <ReusableTypography variant="caption" color="tertiaryBlue">
                {request.email}
              </ReusableTypography>
            </Stack>

            {request.roll_no ? (
              <Stack direction="row" spacing={0.5} alignItems="center">
                <BadgeOutlinedIcon
                  sx={{ fontSize: 15, color: "var(--palette-primary-blue)" }}
                />
                <ReusableTypography variant="caption" color="tertiaryBlue">
                  Roll No: {request.roll_no}
                </ReusableTypography>
              </Stack>
            ) : null}
          </Stack>
        </Stack>
      </Stack>

      <Stack
        direction="row"
        spacing={1.25}
        flexWrap="wrap"
        sx={{ alignSelf: { xs: "flex-end", sm: "center" }, flexShrink: 0 }}
      >
        <ReusableButton
          text="Approve"
          size="small"
          startIcon={<CheckCircleOutlinedIcon />}
          color="var(--palette-primary-blue)"
          onClick={() => onApprove(request)}
          loading={isBusy && isApproving}
          disabled={isBusy}
        />
        <ReusableButton
          text="Reject"
          size="small"
          variant="outlined"
          startIcon={<CloseOutlinedIcon />}
          color="var(--palette-error)"
          borderColor="var(--palette-error)"
          onClick={() => onReject(request)}
          loading={isBusy && isRejecting}
          disabled={isBusy}
        />
      </Stack>
    </Box>
  );
};

const FacultyPendingSignupRequests = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState(null);

  const collegeId = useMemo(
    () => normalizeCollegeId(user?.college_id),
    [user?.college_id],
  );

  const { data, isPending, isError, error } = usePendingSignups(collegeId, {
    role: "student",
  });
  const { approveMutation, rejectMutation } =
    useSignupApprovalActions(collegeId);

  const pendingStudents = useMemo(
    () =>
      (data?.pending_signups ?? []).filter(
        (request) => request.role === "student",
      ),
    [data?.pending_signups],
  );

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return pendingStudents;
    return pendingStudents.filter(
      (student) =>
        student.name?.toLowerCase().includes(query) ||
        student.email?.toLowerCase().includes(query) ||
        student.roll_no?.toLowerCase().includes(query),
    );
  }, [pendingStudents, search]);

  const busyUserId = approveMutation.isPending
    ? approveMutation.variables
    : rejectMutation.isPending
      ? rejectMutation.variables
      : null;

  const handleApprove = (student) => {
    approveMutation.mutate(student.id, {
      onSuccess: () => {
        setFeedback({
          severity: "success",
          message: `${student.name} has been approved and can now log in.`,
        });
      },
      onError: (err) => {
        setFeedback({
          severity: "error",
          message:
            err?.response?.data?.message ??
            `Could not approve ${student.name}.`,
        });
      },
    });
  };

  const handleReject = (student) => {
    rejectMutation.mutate(student.id, {
      onSuccess: () => {
        setFeedback({
          severity: "info",
          message: `${student.name}'s signup request was rejected.`,
        });
      },
      onError: (err) => {
        setFeedback({
          severity: "error",
          message:
            err?.response?.data?.message ?? `Could not reject ${student.name}.`,
        });
      },
    });
  };

  return (
    <Stack spacing={3}>
      <DashboardWelcomeBanner
        roleLabel="Faculty"
        title="Pending student requests"
        subtitle="Review students who self-registered with your college code and approve or reject their access."
      />

      {feedback ? (
        <Alert
          severity={feedback.severity}
          onClose={() => setFeedback(null)}
          sx={{ borderRadius: "var(--radius-xl)" }}
        >
          {feedback.message}
        </Alert>
      ) : null}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <DashboardKpiCard
            label="Pending approvals"
            value={isPending ? "…" : pendingStudents.length}
            helper="Students awaiting faculty review"
            icon={PendingActionsOutlinedIcon}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <DashboardKpiCard
            label="Matching filter"
            value={isPending ? "…" : filteredStudents.length}
            helper={search.trim() ? "Filtered by search query" : "Showing all requests"}
            icon={SchoolOutlinedIcon}
          />
        </Grid>
      </Grid>

      <DashboardSectionCard
        title="Student signup queue"
        subtitle="Approve verified students so they can access their dashboard, risk insights, and learning plans."
      >
        <Stack spacing={2.5}>
          <ReusableTextField
            width={{ xs: "100%", sm: "360px" }}
            placeholder="Search by student name, email, or roll no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<SearchOutlinedIcon />}
          />

          {isPending ? (
            <Stack alignItems="center" py={5}>
              <CircularProgress size={30} />
            </Stack>
          ) : isError ? (
            <Alert severity="error" sx={{ borderRadius: "var(--radius-xl)" }}>
              {error?.response?.data?.message ??
                "Could not load pending student signups."}
            </Alert>
          ) : filteredStudents.length === 0 ? (
            <Box
              sx={{
                py: 5,
                textAlign: "center",
                borderRadius: "var(--radius-xl)",
                bgcolor: "var(--palette-primary-blue-5)",
                border: "1px dashed var(--palette-primary-blue-20)",
              }}
            >
              <ReusableTypography fontWeight="semibold" color="secondaryDark">
                {pendingStudents.length === 0
                  ? "No pending student requests"
                  : "No matching student requests"}
              </ReusableTypography>
              <ReusableTypography
                variant="caption"
                color="tertiaryBlue"
                sx={{ display: "block", mt: 0.5 }}
              >
                {pendingStudents.length === 0
                  ? "All self-registered students for your college have been reviewed."
                  : "Try clearing or adjusting your search query."}
              </ReusableTypography>
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {filteredStudents.map((request) => (
                <PendingStudentCard
                  key={request.id}
                  request={request}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  isApproving={approveMutation.isPending}
                  isRejecting={rejectMutation.isPending}
                  busyUserId={busyUserId}
                />
              ))}
            </Stack>
          )}
        </Stack>
      </DashboardSectionCard>
    </Stack>
  );
};

export default FacultyPendingSignupRequests;
