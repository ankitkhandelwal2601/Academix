export const normalizeCollegeId = (collegeId) => {
  if (collegeId == null || collegeId === "") {
    return null;
  }
  const parsed = Number(collegeId);
  return Number.isFinite(parsed) ? parsed : null;
};

export const buildFacultyMentorOptions = (facultyList, collegeId) => {
  const normalizedCollegeId = normalizeCollegeId(collegeId);
  if (normalizedCollegeId == null) {
    return [];
  }

  return (facultyList ?? [])
    .filter((member) => {
      if (member.college_id != null && member.college_id !== "") {
        return Number(member.college_id) === normalizedCollegeId;
      }
      return true;
    })
    .filter((member) => (member.status ?? "active") === "active")
    .map((member) => ({
      label: member.name,
      value: String(member.id),
    }));
};