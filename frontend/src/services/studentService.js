import axiosInstance from "@/services/axiosInstance";

export const fetchCollegeStudents = async (
  collegeId,
  collegeCode,
  mentorId,
) => {
  const response = await axiosInstance.get("/api/college-admin/students", {
    params: {
      college_id: collegeId,
      ...(collegeCode ? { college_code: collegeCode } : {}),
      ...(mentorId != null && mentorId !== ""
        ? { mentor_id: mentorId }
        : {}),
    },
  });
  return response.data;
};

const buildStudentBody = ({
  collegeId,
  name,
  email,
  rollNo,
  phone,
  department,
  dateOfJoining,
  programme,
  currentSemester,
  sectionBatch,
  subjects,
  mentorId,
  status,
  createdBy,
  temporaryPassword,
}) => ({
  college_id: collegeId,
  name,
  email,
  roll_no: rollNo,
  phone,
  department,
  date_of_joining: dateOfJoining,
  programme,
  current_semester: currentSemester,
  section_batch: sectionBatch,
  subjects,
  mentor_id: mentorId || null,
  ...(status != null && status !== "" ? { status } : {}),
  ...(createdBy != null ? { created_by: createdBy } : {}),
  ...(temporaryPassword != null ? { temporary_password: temporaryPassword } : {}),
});

export const createCollegeStudent = async (payload) => {
  const response = await axiosInstance.post(
    "/api/college-admin/students",
    buildStudentBody(payload),
  );
  return response.data;
};

export const updateCollegeStudent = async ({ studentId, ...payload }) => {
  const response = await axiosInstance.patch(
    `/api/college-admin/students/${studentId}`,
    buildStudentBody(payload),
  );
  return response.data;
};

export const deleteCollegeStudent = async ({ studentId, collegeId }) => {
  const response = await axiosInstance.delete(
    `/api/college-admin/students/${studentId}`,
    {
      params: { college_id: collegeId },
    },
  );
  return response.data;
};