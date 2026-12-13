import { useQuery } from "@tanstack/react-query";

import { fetchCollegeStudents } from "@/services/studentService";

export const collegeStudentsQueryKey = (
  collegeId,
  collegeCode,
  mentorId = null,
) => ["college-admin", "students", collegeId, collegeCode ?? null, mentorId];

export default function useCollegeStudents(
  collegeId,
  collegeCode,
  mentorId = null,
) {
  return useQuery({
    queryKey: collegeStudentsQueryKey(collegeId, collegeCode, mentorId),
    queryFn: () => fetchCollegeStudents(collegeId, collegeCode, mentorId),
    enabled: Boolean(collegeId) && Boolean(collegeCode),
  });
}