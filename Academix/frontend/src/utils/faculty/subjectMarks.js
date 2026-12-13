const MARK_FIELDS = ["internal1", "internal2", "quiz", "sem_exam"];

export const isSubjectMarksComplete = (marks) =>
  MARK_FIELDS.every(
    (field) =>
      marks?.[field] !== null &&
      marks?.[field] !== undefined &&
      marks?.[field] !== "",
  );

export const subjectTotalPercent = (marks) => {
  if (!isSubjectMarksComplete(marks)) {
    return null;
  }
  const numeric = MARK_FIELDS.map((field) => Number(marks[field]));
  if (numeric.some((value) => Number.isNaN(value))) {
    return null;
  }
  return numeric.reduce((sum, value) => sum + value, 0);
};

export const aggregateSubjectMarksRow = (subjectMarks) => {
  const complete = (subjectMarks || []).filter(isSubjectMarksComplete);
  const enrolledCount = subjectMarks?.length ?? 0;
  const allComplete =
    enrolledCount > 0 && complete.length === enrolledCount;

  if (complete.length === 0) {
    return {
      internal1: null,
      internal2: null,
      quiz: null,
      semExam: null,
      total: null,
      average: null,
      marksStatus: "Pending",
      allComplete: false,
    };
  }

  const meanField = (field) => {
    const values = complete.map((row) => Number(row[field]));
    const sum = values.reduce((accumulator, value) => accumulator + value, 0);
    return Math.round((sum / values.length) * 100) / 100;
  };

  const subjectTotals = complete
    .map(subjectTotalPercent)
    .filter((value) => value !== null);
  const avgOfTotals =
    subjectTotals.reduce((sum, value) => sum + value, 0) /
    subjectTotals.length;
  const total =
    allComplete && subjectTotals.length === enrolledCount
      ? Math.round(avgOfTotals * 100) / 100
      : null;
  const average =
    total === null ? null : Math.round((total / 100) * 1000) / 10;

  let marksStatus = "Pending";
  if (allComplete && average !== null) {
    marksStatus = average >= 40 ? "Pass" : "At risk";
  } else if (complete.length > 0) {
    marksStatus = "Partial";
  }

  return {
    internal1: meanField("internal1"),
    internal2: meanField("internal2"),
    quiz: meanField("quiz"),
    semExam: meanField("sem_exam"),
    total,
    average,
    marksStatus,
    allComplete,
  };
};