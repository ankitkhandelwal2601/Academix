import axiosInstance from "@/services/axiosInstance";

export const fetchCollegeById = async (collegeId) => {
  const response = await axiosInstance.get("/api/college-admin/college", {
    params: { college_id: collegeId },
  });
  return response.data;
};

export const fetchSuperAdminColleges = async () => {
  try {
    const response = await axiosInstance.get("/api/super-admin/colleges");
    return response.data?.colleges ?? [];
  } catch (error) {
    if (error?.response?.status === 404) {
      const health = await axiosInstance.get("/api/health");
      return (health.data?.colleges ?? []).map((college, index) => ({
        college_id: college.college_id ?? index + 1,
        college_name: college.college_name,
        college_code: college.college_code,
        status: college.status ?? "active",
        created_at: college.created_at ?? null,
        admin_count: 0,
        faculty_count: 0,
        student_count: 0,
        total_users: 0,
      }));
    }
    throw error;
  }
};

export const createSuperAdminCollege = async (payload) => {
  const response = await axiosInstance.post("/api/super-admin/colleges", {
    college_name: payload.collegeName?.trim() ?? "",
    college_code: (payload.collegeCode?.trim() ?? "").toUpperCase(),
    status: payload.status ?? "active",
  });
  return response.data?.college;
};

export const updateSuperAdminCollegeStatus = async (collegeId, status) => {
  const response = await axiosInstance.patch(
    `/api/super-admin/colleges/${collegeId}/status`,
    { status },
  );
  return response.data;
};
