import { useQuery } from "@tanstack/react-query";

import {
  fetchAllStudentsRisk,
  fetchRiskDashboard,
  fetchStudentRisk,
} from "@/services/riskService";

export function useRiskDashboard({ collegeId, mentorId, enabled = true } = {}) {
  return useQuery({
    queryKey: ["risk", "dashboard", collegeId, mentorId ?? null],
    queryFn: () => fetchRiskDashboard({ collegeId, mentorId }),
    enabled: enabled && Boolean(collegeId),
    retry: false,
  });
}

export function useStudentRisk(studentId) {
  return useQuery({
    queryKey: ["risk", "student", studentId],
    queryFn: async () => {
      const data = await fetchStudentRisk(studentId);
      return data?.risk ?? data;
    },
    enabled: Boolean(studentId),
    retry: false,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });
}

export function useAllStudentsRisk({ collegeId, mentorId, enabled = true } = {}) {
  return useQuery({
    queryKey: ["risk", "all", collegeId, mentorId ?? null],
    queryFn: async () => {
      const data = await fetchAllStudentsRisk({ collegeId, mentorId });
      const rows = data?.students ?? data;
      return Array.isArray(rows) ? rows : [];
    },
    enabled: enabled && Boolean(collegeId),
    retry: false,
  });
}