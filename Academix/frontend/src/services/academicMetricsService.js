import axiosInstance from "@/services/axiosInstance";

export const fetchFacultyAcademicMetricsList = async ({
  facultyId,
  collegeId,
}) => {
  const { data } = await axiosInstance.get("/api/faculty/academic-metrics", {
    params: { faculty_id: facultyId, college_id: collegeId },
  });
  return data;
};

export const fetchStudentAcademicMetrics = async ({
  studentId,
  facultyId,
  collegeId,
}) => {
  const { data } = await axiosInstance.get(
    `/api/faculty/students/${studentId}/academic-metrics`,
    {
      params: { faculty_id: facultyId, college_id: collegeId },
    },
  );
  return data;
};

export const saveStudentAcademicMetrics = async ({
  studentId,
  facultyId,
  collegeId,
  totalClasses,
  attendedClasses,
  avgMarks,
  previousTermAvgMarks,
  assignmentDelayCount,
  marksTrend,
  pastFailures,
}) => {
  const { data } = await axiosInstance.put(
    `/api/faculty/students/${studentId}/academic-metrics`,
    {
      faculty_id: facultyId,
      college_id: collegeId,
      total_classes: totalClasses,
      attended_classes: attendedClasses,
      avg_marks: avgMarks,
      previous_term_avg_marks: previousTermAvgMarks,
      assignment_delay_count: assignmentDelayCount,
      marks_trend: marksTrend,
      past_failures: pastFailures,
    },
  );
  return data;
};