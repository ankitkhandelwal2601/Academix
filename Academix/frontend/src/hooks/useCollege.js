import { useQuery } from "@tanstack/react-query";

import { fetchCollegeById } from "@/services/collegeService";

export const collegeQueryKey = (collegeId) => ["college", collegeId];

export default function useCollege(collegeId) {
  return useQuery({
    queryKey: collegeQueryKey(collegeId),
    queryFn: () => fetchCollegeById(collegeId),
    enabled: Boolean(collegeId),
  });
}