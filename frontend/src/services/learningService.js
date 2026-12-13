import axiosInstance from "@/services/axiosInstance";

const unwrap = (response) => response?.data ?? response;

/**
 * Weak areas and recommendation lines for one student.
 * GET /api/learning/student/:id
 */
export async function fetchStudentLearning(studentId) {
  const { data } = await axiosInstance.get(`/api/learning/student/${studentId}`);
  const payload = unwrap(data);
  return payload?.learning ?? payload;
}

/**
 * Full learning plan (resources, practice, path, study plan, progress).
 * GET /api/learning/recommendations/:id
 */
export async function fetchLearningRecommendations(studentId) {
  const { data } = await axiosInstance.get(
    `/api/learning/recommendations/${studentId}`,
  );
  const payload = unwrap(data);
  return payload?.learning ?? payload;
}

/**
 * Per-student weak-area summary for a college or one mentor's mentees.
 * GET /api/learning/dashboard
 */
export async function fetchLearningDashboard({ collegeId, mentorId } = {}) {
  const { data } = await axiosInstance.get("/api/learning/dashboard", {
    params: {
      college_id: collegeId,
      ...(mentorId != null ? { mentor_id: mentorId } : {}),
    },
  });
  return unwrap(data);
}

/**
 * Re-run weak-area analysis for a student (faculty mentor or college admin).
 * POST /api/learning/analyze/:id
 */
export async function analyzeStudentLearning({ studentId, actorId, collegeId }) {
  const { data } = await axiosInstance.post(
    `/api/learning/analyze/${studentId}`,
    { actor_id: actorId, college_id: collegeId },
  );
  const payload = unwrap(data);
  return payload?.learning ?? payload;
}
