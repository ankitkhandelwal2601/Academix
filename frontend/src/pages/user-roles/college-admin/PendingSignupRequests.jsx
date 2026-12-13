import { ReusableButton, ReusableTypography } from "@components";
import { Avatar, Box, CircularProgress, Stack } from "@mui/material";

import useAuth from "@/hooks/useAuth";
import {
  usePendingSignups,
  useSignupApprovalActions,
} from "@/hooks/usePendingSignups";

const PendingSignupCard = ({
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
        backgroundColor: "var(--color-white)",
        border: "1px solid var(--palette-primary-blue-20)",
        borderRadius: "var(--radius-2xl)",
        p: 2,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Avatar src={request.profile_picture ?? undefined} />
        <Stack>
          <ReusableTypography fontWeight="semibold" color="secondaryDark">
            {request.name}
          </ReusableTypography>
          <ReusableTypography color="tertiaryBlue">
            {request.email}
          </ReusableTypography>
        </Stack>
      </Box>
      <Stack direction="row" spacing={1.5} flexWrap="wrap">
        <ReusableButton
          text="Approve"
          color="var(--palette-primary-blue)"
          onClick={() => onApprove(request.id)}
          loading={isBusy && isApproving}
          disabled={isBusy}
        />
        <ReusableButton
          text="Reject"
          variant="outlined"
          color="var(--palette-secondary-dark)"
          borderColor="var(--palette-secondary-dark)"
          onClick={() => onReject(request.id)}
          loading={isBusy && isRejecting}
          disabled={isBusy}
        />
      </Stack>
    </Box>
  );
};

const PendingSignupRequests = () => {
  const { user } = useAuth();
  const collegeId = user?.college_id;

  console.log("USER:", user);
  console.log("COLLEGE ID:", collegeId);

  const { data, isPending, isError, error } = usePendingSignups(collegeId);
  const { approveMutation, rejectMutation } =
    useSignupApprovalActions(collegeId);

  const pendingSignups = data?.pending_signups ?? [];

  const busyUserId = approveMutation.isPending
    ? approveMutation.variables
    : rejectMutation.isPending
      ? rejectMutation.variables
      : null;

  const handleApprove = (userId) => {
    approveMutation.mutate(userId);
  };

  const handleReject = (userId) => {
    rejectMutation.mutate(userId);
  };

  return (
    <>
      <ReusableTypography variant="h1" color="secondaryDark">
        Pending requests
      </ReusableTypography>
      <ReusableTypography variant="body" color="tertiaryBlue">
        Faculty and students who self-registered with your college code cannot
        log in until you approve their account.
      </ReusableTypography>

      {isPending ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : null}

      {isError ? (
        <ReusableTypography color="primaryBlue" sx={{ mt: 2 }}>
          {error?.response?.data?.message ?? "Could not load pending signups."}
        </ReusableTypography>
      ) : null}

      {!isPending && !isError && pendingSignups.length === 0 ? (
        <ReusableTypography variant="body" color="tertiaryBlue" sx={{ mt: 2 }}>
          No pending signup requests right now.
        </ReusableTypography>
      ) : null}

      {!isPending && !isError && pendingSignups.length > 0 ? (
        <Stack direction="column" spacing={2} sx={{ mt: 3, width: "100%" }}>
          {pendingSignups.map((request) => (
            <PendingSignupCard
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
      ) : null}
    </>
  );
};

export default PendingSignupRequests;