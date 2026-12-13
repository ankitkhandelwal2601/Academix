import axiosInstance from "@/services/axiosInstance";

export const fetchCollegeFaculty = async (collegeId, collegeCode) => {
  const response = await axiosInstance.get("/api/college-admin/faculty", {
    params: {
      college_id: collegeId,
      ...(collegeCode ? { college_code: collegeCode } : {}),
    },
  });
  return response.data;
};

export const createCollegeFaculty = async ({
  collegeId,
  name,
  email,
  createdBy,
  phone,
  employeeId,
  department,
  designation,
  subjects,
  classrooms,
  dateOfJoining,
  temporaryPassword,
  status,
  assignAsClassMentor,
  mentoredSection,
}) => {
  const response = await axiosInstance.post("/api/college-admin/faculty", {
    college_id: collegeId,
    name,
    email,
    created_by: createdBy,
    phone,
    employee_id: employeeId,
    department,
    designation,
    subjects,
    classrooms,
    date_of_joining: dateOfJoining,
    temporary_password: temporaryPassword,
    ...(status != null && status !== "" ? { status } : {}),
    assign_as_class_mentor: Boolean(assignAsClassMentor),
    mentored_section: mentoredSection || null,
  });
  return response.data;
};

export const updateCollegeFaculty = async ({
  facultyId,
  collegeId,
  name,
  email,
  phone,
  employeeId,
  department,
  designation,
  subjects,
  classrooms,
  dateOfJoining,
  status,
  assignAsClassMentor,
  mentoredSection,
}) => {
  const response = await axiosInstance.patch(
    `/api/college-admin/faculty/${facultyId}`,
    {
      college_id: collegeId,
      name,
      email,
      phone,
      employee_id: employeeId,
      department,
      designation,
      subjects,
      classrooms,
      date_of_joining: dateOfJoining,
      ...(status != null && status !== "" ? { status } : {}),
      assign_as_class_mentor: Boolean(assignAsClassMentor),
      mentored_section: mentoredSection || null,
    },
  );
  return response.data;
};

export const deleteCollegeFaculty = async ({ facultyId, collegeId }) => {
  const response = await axiosInstance.delete(
    `/api/college-admin/faculty/${facultyId}`,
    {
      params: { college_id: collegeId },
    },
  );
  return response.data;
};