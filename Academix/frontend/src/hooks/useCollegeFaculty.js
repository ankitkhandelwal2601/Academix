import { useQuery } from "@tanstack/react-query";

import { fetchCollegeFaculty } from "@/services/facultyService";

export const collegeFacultyQueryKey = (collegeId, collegeCode) =>
  ["college-admin", "faculty", collegeId, collegeCode ?? null];

export default function useCollegeFaculty(collegeId, collegeCode) {
  return useQuery({
    queryKey: collegeFacultyQueryKey(collegeId, collegeCode),
    queryFn: () => fetchCollegeFaculty(collegeId, collegeCode),
    enabled: Boolean(collegeId) && Boolean(collegeCode),
  });
}