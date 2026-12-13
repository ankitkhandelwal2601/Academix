import axiosInstance from "@/services/axiosInstance";

const unwrap = (response) => response?.data ?? response;

/**
 * Fetch the read-only academic profile for one student.
 *
 * @param {{ studentId: number, collegeId: number }} params
 * @returns {Promise<object>} Profile fields from GET /api/student/:id/profile
 */
export async function fetchStudentProfile({ studentId, collegeId }) {
  const { data } = await axiosInstance.get(
    `/api/student/${studentId}/profile`,
    {
      params: { college_id: collegeId },
    },
  );
  const payload = unwrap(data);
  return payload?.profile ?? payload;
}
