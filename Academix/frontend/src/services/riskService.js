import axiosInstance from "@/services/axiosInstance";

const unwrap = (response) => response?.data ?? response;

export async function fetchRiskDashboard({ collegeId, mentorId } = {}) {
  const { data } = await axiosInstance.get("/api/risk/dashboard", {
    params: {
      college_id: collegeId,
      ...(mentorId != null ? { mentor_id: mentorId } : {}),
    },
  });
  return unwrap(data);
}

export async function fetchStudentRisk(studentId) {
  const { data } = await axiosInstance.get(`/api/risk/student/${studentId}`);
  return unwrap(data);
}

export async function fetchAllStudentsRisk({ collegeId, mentorId } = {}) {
  const { data } = await axiosInstance.get("/api/risk/all", {
    params: {
      college_id: collegeId,
      ...(mentorId != null ? { mentor_id: mentorId } : {}),
    },
  });
  return unwrap(data);
}

export async function predictStudentRisk(studentId) {
  const { data } = await axiosInstance.post(`/api/risk/predict/${studentId}`);
  return unwrap(data);
}