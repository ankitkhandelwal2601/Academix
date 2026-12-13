import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  fetchMentorSubjectMarks,
  fetchStudentSubjectMarks,
  saveStudentSubjectMarks,
} from "@/services/marksService";

export const mentorSubjectMarksQueryKey = (facultyId, collegeId) => [
  "faculty",
  "subject-marks",
  facultyId,
  collegeId,
];

export const studentSubjectMarksQueryKey = (
  studentId,
  facultyId,
  collegeId,
) => ["faculty", "subject-marks", studentId, facultyId, collegeId];

export function useMentorSubjectMarks(facultyId, collegeId) {
  return useQuery({
    queryKey: mentorSubjectMarksQueryKey(facultyId, collegeId),
    queryFn: () =>
      fetchMentorSubjectMarks({
        facultyId,
        collegeId,
      }),
    enabled: Boolean(facultyId) && Boolean(collegeId),
  });
}

export function useStudentSubjectMarks(studentId, facultyId, collegeId) {
  return useQuery({
    queryKey: studentSubjectMarksQueryKey(studentId, facultyId, collegeId),
    queryFn: () =>
      fetchStudentSubjectMarks({
        studentId,
        facultyId,
        collegeId,
      }),
    enabled: Boolean(studentId) && Boolean(facultyId) && Boolean(collegeId),
  });
}

export function useSaveStudentSubjectMarks(facultyId, collegeId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => saveStudentSubjectMarks(payload),
    onSuccess: (_data, variables) => {
      if (facultyId && collegeId) {
        queryClient.invalidateQueries({
          queryKey: mentorSubjectMarksQueryKey(facultyId, collegeId),
        });
        queryClient.invalidateQueries({
          queryKey: ["faculty", "academic-metrics", facultyId, collegeId],
        });
      }
      if (variables?.studentId) {
        queryClient.invalidateQueries({
          queryKey: studentSubjectMarksQueryKey(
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