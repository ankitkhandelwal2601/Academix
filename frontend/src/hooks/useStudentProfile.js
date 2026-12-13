import { useQuery } from "@tanstack/react-query";

import { fetchStudentProfile } from "@/services/studentProfileService";

/**
 * Student academic profile for the logged-in student (read-only).
 *
 * @param {number|undefined} studentId
 * @param {number|undefined} collegeId
 */
export function useStudentProfile(studentId, collegeId) {
  return useQuery({
    queryKey: ["student", "profile", studentId, collegeId],
    queryFn: () => fetchStudentProfile({ studentId, collegeId }),
    enabled: Boolean(studentId) && Boolean(collegeId),
    retry: false,
    staleTime: 0,
    refetchOnMount: "always",
  });
}
