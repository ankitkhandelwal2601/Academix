import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  analyzeStudentLearning,
  fetchLearningDashboard,
  fetchLearningRecommendations,
  fetchStudentLearning,
} from "@/services/learningService";

const liveQueryOptions = {
  retry: false,
  staleTime: 0,
  refetchOnMount: "always",
  refetchOnWindowFocus: true,
};

/** Weak areas and recommendation lines for one student. */
export function useStudentLearning(studentId, { enabled = true } = {}) {
  return useQuery({
    queryKey: ["learning", "student", studentId],
    queryFn: () => fetchStudentLearning(studentId),
    enabled: enabled && Boolean(studentId),
    ...liveQueryOptions,
  });
}

/** Full learning plan with progress for one student. */
export function useLearningRecommendations(studentId) {
  return useQuery({
    queryKey: ["learning", "recommendations", studentId],
    queryFn: () => fetchLearningRecommendations(studentId),
    enabled: Boolean(studentId),
    ...liveQueryOptions,
  });
}

/** Per-student weak-area summary for faculty and college admins. */
export function useLearningDashboard({ collegeId, mentorId, enabled = true } = {}) {
  return useQuery({
    queryKey: ["learning", "dashboard", collegeId, mentorId ?? null],
    queryFn: () => fetchLearningDashboard({ collegeId, mentorId }),
    enabled: enabled && Boolean(collegeId),
    ...liveQueryOptions,
  });
}

/** Re-run analysis for one student, then refresh every learning query. */
export function useAnalyzeStudentLearning() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: analyzeStudentLearning,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["learning"] }),
  });
}
