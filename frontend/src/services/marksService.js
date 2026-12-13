import axiosInstance from "@/services/axiosInstance";

export const fetchMentorSubjectMarks = async ({ facultyId, collegeId }) => {
  const { data } = await axiosInstance.get("/api/faculty/subject-marks", {
    params: { faculty_id: facultyId, college_id: collegeId },
  });
  return data;
};

export const fetchStudentSubjectMarks = async ({
  studentId,
  facultyId,
  collegeId,
}) => {
  const { data } = await axiosInstance.get(
    `/api/faculty/students/${studentId}/subject-marks`,
    {
      params: { faculty_id: facultyId, college_id: collegeId },
    },
  );
  return data;
};

export const saveStudentSubjectMarks = async ({
  studentId,
  facultyId,
  collegeId,
  subjects,
}) => {
  const { data } = await axiosInstance.put(
    `/api/faculty/students/${studentId}/subject-marks`,
    {
      faculty_id: facultyId,
      college_id: collegeId,
      subjects,
    },
  );
  return data;
};