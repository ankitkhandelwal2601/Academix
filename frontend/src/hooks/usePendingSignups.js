import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  approvePendingSignup,
  fetchPendingSignups,
  rejectPendingSignup,
} from "@/services/signupApprovalService";

export const pendingSignupsQueryKey = (collegeId, role = null) => [
  "college-admin",
  "pending-signups",
  collegeId,
  role,
];

export function usePendingSignups(collegeId, { role } = {}) {
  return useQuery({
    queryKey: pendingSignupsQueryKey(collegeId, role ?? null),
    queryFn: () => fetchPendingSignups(collegeId, { role }),
    enabled: Boolean(collegeId),
  });
}

export function useSignupApprovalActions(collegeId) {
  const queryClient = useQueryClient();

  const invalidateRelated = () => {
    if (!collegeId) {
      return;
    }
    queryClient.invalidateQueries({
      queryKey: ["college-admin", "pending-signups", collegeId],
    });
    queryClient.invalidateQueries({
      queryKey: ["college-admin", "faculty", collegeId],
    });
    queryClient.invalidateQueries({
      queryKey: ["college-admin", "students", collegeId],
    });
  };

  const approveMutation = useMutation({
    mutationFn: (userId) => approvePendingSignup({ collegeId, userId }),
    onSuccess: invalidateRelated,
  });

  const rejectMutation = useMutation({
    mutationFn: (userId) => rejectPendingSignup({ collegeId, userId }),
    onSuccess: invalidateRelated,
  });

  return { approveMutation, rejectMutation };
}