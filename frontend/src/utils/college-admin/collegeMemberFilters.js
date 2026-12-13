import {
  normalizeCollegeId,
} from "@/utils/college-admin/facultyMentorOptions";

export const normalizeCollegeCode = (collegeCode) =>
  (collegeCode || "").trim().toUpperCase();

export const belongsToAdminCollege = (member, collegeId, collegeCode) => {
  const normalizedCollegeId = normalizeCollegeId(collegeId);
  if (normalizedCollegeId == null) {
    return false;
  }

  if (member?.college_id != null && member.college_id !== "") {
    if (Number(member.college_id) !== normalizedCollegeId) {
      return false;
    }
  }

  const adminCode = normalizeCollegeCode(collegeCode);
  if (!adminCode) {
    return true;
  }

  if (member?.college_code) {
    return normalizeCollegeCode(member.college_code) === adminCode;
  }

  return member?.college_id == null
    || Number(member.college_id) === normalizedCollegeId;
};

export const filterByAdminCollege = (members, collegeId, collegeCode) =>
  (members ?? []).filter((member) =>
    belongsToAdminCollege(member, collegeId, collegeCode),
  );

export const filterStudentsByMentor = (students, mentorId) => {
  if (mentorId == null || mentorId === "") {
    return students ?? [];
  }
  const normalizedMentorId = Number(mentorId);
  if (!Number.isFinite(normalizedMentorId)) {
    return [];
  }
  return (students ?? []).filter(
    (student) => Number(student?.mentor_id) === normalizedMentorId,
  );
};