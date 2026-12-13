import { useEffect, useMemo, useState } from "react";
import { Box, Drawer, IconButton, Stack } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";

import ReusableButton from "@/components/ReusableButton";
import ReusableChip from "@/components/ReusableChip";
import ReusableTextField from "@/components/ReusableTextField";
import ReusableTypography from "@/components/ReusableTypography";
import {
  useSaveStudentSubjectMarks,
  useStudentSubjectMarks,
} from "@/hooks/useStudentMarks";
import { FACULTY_SUBJECT_OPTIONS } from "@/utils/constants/college-admin/facultySubjects";
import {
  aggregateSubjectMarksRow,
  subjectTotalPercent,
} from "@/utils/faculty/subjectMarks";

const DRAWER_WIDTH = 620;

const subjectLabelByValue = FACULTY_SUBJECT_OPTIONS.reduce(
  (accumulator, option) => {
    accumulator[option.value] = option.label;
    return accumulator;
  },
  {},
);

const FIELD_CONFIG = [
  { key: "internal1", label: "Internal 1", max: 20 },
  { key: "internal2", label: "Internal 2", max: 20 },
  { key: "quiz", label: "Quiz", max: 10 },
  { key: "sem_exam", label: "Semester exam", max: 50 },
];

const emptySubjectForm = () => ({
  internal1: "",
  internal2: "",
  quiz: "",
  sem_exam: "",
});

const mapApiToForm = (subjects) => {
  const form = {};
  for (const row of subjects || []) {
    form[row.subject] = {
      internal1: row.internal1 != null ? String(row.internal1) : "",
      internal2: row.internal2 != null ? String(row.internal2) : "",
      quiz: row.quiz != null ? String(row.quiz) : "",
      sem_exam: row.sem_exam != null ? String(row.sem_exam) : "",
    };
  }
  return form;
};

const FacultyEnterMarksDrawer = ({
  open,
  onClose,
  student,
  facultyId,
  collegeId,
  onSaved,
}) => {
  const studentId = student?.id;
  const { data, isPending } = useStudentSubjectMarks(
    studentId,
    facultyId,
    collegeId,
  );
  const saveMutation = useSaveStudentSubjectMarks(facultyId, collegeId);
  const isSubmitting = saveMutation.isPending;

  const [formBySubject, setFormBySubject] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");

  const enrolledSubjects = useMemo(
    () => data?.subjects?.map((row) => row.subject) ?? [],
    [data?.subjects],
  );

  useEffect(() => {
    if (!open) {
      return;
    }
    const mapped = mapApiToForm(data?.subjects);
    for (const subject of enrolledSubjects) {
      if (!mapped[subject]) {
        mapped[subject] = emptySubjectForm();
      }
    }
    setFormBySubject(mapped);
    setFieldErrors({});
    setFormError("");
  }, [open, data?.subjects, enrolledSubjects]);

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  const handleFieldChange = (subject, field) => (event) => {
    setFormBySubject((current) => ({
      ...current,
      [subject]: {
        ...current[subject],
        [field]: event.target.value,
      },
    }));
    setFieldErrors((current) => {
      if (!current[subject]?.[field]) {
        return current;
      }
      const next = { ...current };
      const subjectErrors = { ...(next[subject] || {}) };
      delete subjectErrors[field];
      if (Object.keys(subjectErrors).length === 0) {
        delete next[subject];
      } else {
        next[subject] = subjectErrors;
      }
      return next;
    });
  };

  const validate = () => {
    const errors = {};
    const payload = [];

    for (const subject of enrolledSubjects) {
      const values = formBySubject[subject] || emptySubjectForm();
      const subjectErrors = {};

      for (const field of FIELD_CONFIG) {
        const raw = values[field.key]?.trim() ?? "";
        if (!raw) {
          subjectErrors[field.key] = "Required.";
          continue;
        }
        const numeric = Number(raw);
        if (Number.isNaN(numeric) || numeric < 0 || numeric > field.max) {
          subjectErrors[field.key] = `Enter a value between 0 and ${field.max}.`;
        }
      }

      if (Object.keys(subjectErrors).length > 0) {
        errors[subject] = subjectErrors;
        continue;
      }

      payload.push({
        subject,
        internal1: Number(values.internal1),
        internal2: Number(values.internal2),
        quiz: Number(values.quiz),
        sem_exam: Number(values.sem_exam),
      });
    }

    return {
      isValid:
        Object.keys(errors).length === 0 &&
        payload.length === enrolledSubjects.length,
      errors,
      payload,
    };
  };

  const previewAggregate = useMemo(() => {
    const rows = enrolledSubjects.map((subject) => {
      const values = formBySubject[subject];
      if (!values) {
        return { subject };
      }
      return {
        subject,
        internal1: values.internal1,
        internal2: values.internal2,
        quiz: values.quiz,
        sem_exam: values.sem_exam,
      };
    });
    return aggregateSubjectMarksRow(rows);
  }, [enrolledSubjects, formBySubject]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const { isValid, errors, payload } = validate();
    setFieldErrors(errors);
    if (!isValid || !studentId) {
      setFormError("Enter valid marks for every enrolled subject.");
      return;
    }

    setFormError("");
    try {
      await saveMutation.mutateAsync({
        studentId,
        facultyId,
        collegeId,
        subjects: payload,
      });
      onSaved?.();
      onClose();
    } catch (saveError) {
      setFormError(
        saveError.response?.data?.message ||
          "Could not save marks. Try again.",
      );
    }
  };

  const studentName = student?.name ?? "—";
  const studentRoll = student?.roll_no ?? "—";

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={handleClose}
      ModalProps={{ keepMounted: false }}
      slotProps={{
        backdrop: {
          sx: { backgroundColor: "rgba(19, 33, 49, 0.45)" },
        },
        paper: {
          sx: {
            width: { xs: "100%", sm: DRAWER_WIDTH },
            maxWidth: "100%",
            boxSizing: "border-box",
            backgroundColor: "var(--color-white)",
            display: "flex",
            flexDirection: "column",
            height: "100%",
            maxHeight: "100dvh",
          },
        },
      }}
    >
      <Box
        component="form"
        onSubmit={handleSubmit}
        noValidate
        sx={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
          height: "100%",
          px: 3,
          pt: 3,
          pb: 0,
        }}
      >
        <Stack
          direction="row"
          alignItems="flex-start"
          justifyContent="space-between"
          spacing={2}
          sx={{ flexShrink: 0 }}
        >
          <Stack spacing={0.5} sx={{ flex: 1 }}>
            <ReusableTypography variant="h1" color="secondaryDark">
              Enter marks
            </ReusableTypography>
            <ReusableTypography variant="caption" color="tertiaryBlue">
              Record per-subject scores (out of 100 each).
            </ReusableTypography>
          </Stack>
          <IconButton
            aria-label="Close drawer"
            onClick={handleClose}
            disabled={isSubmitting}
            sx={{ color: "var(--palette-primary-blue)" }}
          >
            <CloseIcon />
          </IconButton>
        </Stack>

        <Box
          sx={{
            mt: 4,
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            pr: 0.5,
            mr: -0.5,
          }}
        >
          <Stack spacing={2.5} sx={{ pb: 2 }}>
            <Stack
              direction="row"
              spacing={2}
              sx={{ alignItems: "center" }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={2}
                sx={{ flex: 1, minWidth: 0 }}
              >
                <ReusableTypography fontWeight="bold" color="secondaryDark">
                  Student name:
                </ReusableTypography>
                <ReusableTypography color="tertiaryBlue">
                  {studentName}
                </ReusableTypography>
              </Stack>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={2}
                sx={{ flex: 1, minWidth: 0 }}
              >
                <ReusableTypography fontWeight="bold" color="secondaryDark">
                  Roll number:
                </ReusableTypography>
                <ReusableTypography color="tertiaryBlue">
                  {studentRoll}
                </ReusableTypography>
              </Stack>
            </Stack>

            {isPending ? (
              <ReusableTypography color="tertiaryBlue">
                Loading marks…
              </ReusableTypography>
            ) : enrolledSubjects.length === 0 ? (
              <ReusableTypography color="tertiaryBlue">
                This student has no subjects on file. Add subjects in the
                student profile first.
              </ReusableTypography>
            ) : (
              enrolledSubjects.map((subject) => {
                const label = subjectLabelByValue[subject] ?? subject;
                const values = formBySubject[subject] || emptySubjectForm();
                const subjectErrors = fieldErrors[subject] || {};
                const total = subjectTotalPercent({
                  ...values,
                  sem_exam: values.sem_exam,
                });

                return (
                  <Box
                    key={subject}
                    sx={{
                      border: "1px solid var(--palette-primary-blue-20)",
                      borderRadius: "var(--radius-lg)",
                      p: 2,
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="flex-start"
                      spacing={2}
                      sx={{ mb: 1.5 }}
                    >
                      <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
                        <ReusableTypography color="secondaryDark">
                          {label}
                        </ReusableTypography>
                        <ReusableTypography color="tertiaryBlue">
                          Internal, quiz, and semester exam for this subject
                        </ReusableTypography>
                      </Stack>
                      <ReusableTypography variant="caption" color="secondaryDark">
                        Total: {total === null ? "—" : `${total}/100`}
                      </ReusableTypography>
                    </Stack>

                    <Stack spacing={2}>
                      <Stack
                        direction="row"
                        spacing={2}
                        sx={{ alignItems: "flex-start" }}
                      >
                        {FIELD_CONFIG.slice(0, 2).map((field) => (
                          <Stack
                            key={field.key}
                            spacing={1}
                            sx={{ flex: 1, minWidth: 0 }}
                          >
                            <ReusableTypography color="secondaryDark" required>
                              {field.label}
                            </ReusableTypography>
                            <ReusableTextField
                              name={`${subject}-${field.key}`}
                              value={values[field.key]}
                              onChange={handleFieldChange(subject, field.key)}
                              width="100%"
                              type="number"
                              placeholder={`0–${field.max}`}
                              error={Boolean(subjectErrors[field.key])}
                              helperText={
                                subjectErrors[field.key] ||
                                `Out of ${field.max}`
                              }
                            />
                          </Stack>
                        ))}
                      </Stack>
                      <Stack
                        direction="row"
                        spacing={2}
                        sx={{ alignItems: "flex-start" }}
                      >
                        {FIELD_CONFIG.slice(2).map((field) => (
                          <Stack
                            key={field.key}
                            spacing={1}
                            sx={{ flex: 1, minWidth: 0 }}
                          >
                            <ReusableTypography color="secondaryDark" required>
                              {field.label}
                            </ReusableTypography>
                            <ReusableTextField
                              name={`${subject}-${field.key}`}
                              value={values[field.key]}
                              onChange={handleFieldChange(subject, field.key)}
                              width="100%"
                              type="number"
                              placeholder={`0–${field.max}`}
                              error={Boolean(subjectErrors[field.key])}
                              helperText={
                                subjectErrors[field.key] ||
                                `Out of ${field.max}`
                              }
                            />
                          </Stack>
                        ))}
                      </Stack>
                    </Stack>
                  </Box>
                );
              })
            )}

            {previewAggregate.allComplete ? (
              <Box
                sx={{
                  borderRadius: "var(--radius-lg)",
                  backgroundColor: "var(--color-background-primary-dark)",
                  p: 2,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                    minHeight: 28,
                  }}
                >
                  <ReusableTypography
                    color="white"
                    sx={{
                      m: 0,
                      lineHeight: 1,
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    Live Grade Computation
                  </ReusableTypography>
                  <ReusableChip
                    label="Completed"
                    height={28}
                    sx={{ flexShrink: 0, my: 0 }}
                  />
                </Box>
                <Box
                  component="hr"
                  sx={{
                    border: 0,
                    borderTop: "1px solid rgba(255, 255, 255, 0.2)",
                    my: 1.5,
                    mx: 0,
                  }}
                />
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    gap: 2,
                  }}
                >
                  <Stack spacing={0.75} sx={{ alignItems: "flex-start" }}>
                    <ReusableTypography
                      variant="caption"
                      sx={{ color: "rgba(255, 255, 255, 0.55)" }}
                    >
                      Calculated Total
                    </ReusableTypography>
                    <Stack direction="row" alignItems="baseline" spacing={0.5}>
                      <ReusableTypography
                        fontWeight="bold"
                        color="white"
                        sx={{ fontSize: "2rem", lineHeight: 1 }}
                      >
                        {previewAggregate.total != null
                          ? Number(previewAggregate.total.toFixed(1))
                          : "—"}
                      </ReusableTypography>
                      <ReusableTypography
                        component="span"
                        sx={{
                          color: "rgba(255, 255, 255, 0.45)",
                          fontSize: "1.25rem",
                          lineHeight: 1,
                        }}
                      >
                        /
                      </ReusableTypography>
                      <ReusableTypography
                        component="span"
                        sx={{
                          color: "rgba(255, 255, 255, 0.45)",
                          fontSize: "1.125rem",
                          fontWeight: 500,
                          lineHeight: 1,
                        }}
                      >
                        100
                      </ReusableTypography>
                    </Stack>
                  </Stack>
                  <Stack spacing={0.75} sx={{ alignItems: "flex-end", textAlign: "right" }}>
                    <ReusableTypography
                      variant="caption"
                      sx={{ color: "rgba(255, 255, 255, 0.55)" }}
                    >
                      Average Percentage
                    </ReusableTypography>
                    <ReusableTypography
                      fontWeight="bold"
                      color="tertiaryBlue"
                      sx={{ fontSize: "2rem", lineHeight: 1 }}
                    >
                      {previewAggregate.average != null
                        ? `${Number(previewAggregate.average.toFixed(1))}%`
                        : "—"}
                    </ReusableTypography>
                  </Stack>
                </Box>
              </Box>
            ) : null}

            {formError ? (
              <ReusableTypography variant="caption" sx={{ color: "error.main" }}>
                {formError}
              </ReusableTypography>
            ) : null}
          </Stack>
        </Box>

        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            flexShrink: 0,
            pt: 2,
            pb: 3,
            px: 0,
            mx: -0.5,
            borderTop: "1px solid var(--palette-primary-blue-20)",
            backgroundColor: "var(--color-white)",
            justifyContent: "flex-end",
          }}
        >
          <ReusableButton
            text="Cancel"
            variant="outlined"
            color="var(--palette-primary-blue)"
            borderColor="var(--palette-primary-blue-30)"
            borderRadius="var(--radius-lg)"
            disabled={isSubmitting || isPending}
            onClick={handleClose}
          />
          <ReusableButton
            type="submit"
            text="Save marks"
            variant="contained"
            color="var(--palette-secondary-dark)"
            borderRadius="var(--radius-lg)"
            startIcon={<SaveOutlinedIcon />}
            loading={isSubmitting}
            disabled={
              isSubmitting || isPending || enrolledSubjects.length === 0
            }
          />
        </Stack>
      </Box>
    </Drawer>
  );
};

export default FacultyEnterMarksDrawer;