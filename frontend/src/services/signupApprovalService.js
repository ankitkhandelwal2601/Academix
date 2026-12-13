import axiosInstance from "@/services/axiosInstance";

export const fetchPendingSignups = async (collegeId, { role } = {}) => {
  const response = await axiosInstance.get(
    "/api/college-admin/pending-signups",
    {
      params: {
        college_id: collegeId,
        ...(role ? { role } : {}),
      },
    },
  );
  return response.data;
};

export const approvePendingSignup = async ({ collegeId, userId }) => {
  const response = await axiosInstance.post(
    `/api/college-admin/pending-signups/${userId}/approve`,
    { college_id: collegeId },
  );
  return response.data;
};

export const rejectPendingSignup = async ({ collegeId, userId }) => {
  const response = await axiosInstance.post(
    `/api/college-admin/pending-signups/${userId}/reject`,
    { college_id: collegeId },
  );
  return response.data;
};