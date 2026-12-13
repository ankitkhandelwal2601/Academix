import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  fetchFacultyAcademicMetricsList,
  fetchStudentAcademicMetrics,
  saveStudentAcademicMetrics,
} from "@/services/academicMetricsService";

export const facultyAcademicMetricsQueryKey = (facultyId, collegeId) => [
  "faculty",
  "academic-metrics",
  facultyId,
  collegeId,
];

export const studentAcademicMetricsQueryKey = (
  studentId,
  facultyId,
  collegeId,
) => ["faculty", "academic-metrics", studentId, facultyId, collegeId];

export function useFacultyAcademicMetricsList(facultyId, collegeId) {
  return useQuery({
    queryKey: facultyAcademicMetricsQueryKey(facultyId, collegeId),
    queryFn: () =>
      fetchFacultyAcademicMetricsList({
        facultyId,
        collegeId,
      }),
    enabled: Boolean(facultyId) && Boolean(collegeId),
  });
}

export function useStudentAcademicMetrics(studentId, facultyId, collegeId) {
  return useQuery({
    queryKey: studentAcademicMetricsQueryKey(studentId, facultyId, collegeId),
    queryFn: () =>
      fetchStudentAcademicMetrics({
        studentId,
        facultyId,
        collegeId,
      }),
    enabled: Boolean(studentId) && Boolean(facultyId) && Boolean(collegeId),
  });
}

export function useSaveAcademicMetrics(facultyId, collegeId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => saveStudentAcademicMetrics(payload),
    onSuccess: (_data, variables) => {
      if (facultyId && collegeId) {
        queryClient.invalidateQueries({
          queryKey: facultyAcademicMetricsQueryKey(facultyId, collegeId),
        });
      }
      if (variables?.studentId) {
        queryClient.invalidateQueries({
          queryKey: studentAcademicMetricsQueryKey(
            variables.studentId,
            facultyId,
            collegeId,
          ),
        });
      }
      queryClient.invalidateQueries({ queryKey: ["risk"] });
    },
  });
}