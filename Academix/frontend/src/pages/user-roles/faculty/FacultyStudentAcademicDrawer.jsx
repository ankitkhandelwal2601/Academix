import { useEffect, useMemo, useState } from "react";
import { Box, Drawer, IconButton, Stack } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import ReusableButton from "@/components/ReusableButton";
import ReusableChip from "@/components/ReusableChip";
import ReusableTextField from "@/components/ReusableTextField";
import ReusableTypography from "@/components/ReusableTypography";
import {
  useSaveAcademicMetrics,
  useStudentAcademicMetrics,
} from "@/hooks/useAcademicMetrics";
import { Link as RouterLink } from "react-router-dom";

const DRAWER_WIDTH = 620;
const ATTENDANCE_LOW_THRESHOLD = 75;

const emptyForm = {
  totalClasses: "",
  attendedClasses: "",
  avgMarks: "",
  previousTermAvgMarks: "",
  assignmentDelayCount: "0",
  marksTrend: "0",
  pastFailures: "0",
};

const mapMetricsToForm = (metrics) => {
  if (!metrics) {
    return emptyForm;
  }

  let previousTermAvgMarks = "";
  if (metrics.previous_term_avg_marks != null) {
    previousTermAvgMarks = String(metrics.previous_term_avg_marks);
  } else if (
    !metrics.is_first_term &&
    metrics.avg_marks != null &&
    metrics.marks_trend != null
  ) {
    const derived =
      Number(metrics.avg_marks) - Number(metrics.marks_trend);
    if (!Number.isNaN(derived)) {
      previousTermAvgMarks = String(Math.round(derived * 10) / 10);
    }
  }

  return {
    totalClasses:
      metrics.total_classes != null ? String(metrics.total_classes) : "",
    attendedClasses:
      metrics.attended_classes != null
        ? String(metrics.attended_classes)
        : "",
    avgMarks: metrics.avg_marks != null ? String(metrics.avg_marks) : "",
    previousTermAvgMarks,
    assignmentDelayCount:
      metrics.assignment_delay_count != null
        ? String(metrics.assignment_delay_count)
        : "0",
    marksTrend:
      metrics.marks_trend != null ? String(metrics.marks_trend) : "0",
    pastFailures:
      metrics.past_failures != null ? String(metrics.past_failures) : "0",
  };
};

const SectionBadge = ({ label, variant = "default" }) => {
  if (variant === "editable") {
    return <ReusableChip label={label} border sx={{ height: 24 }} />;
  }
  if (variant === "readonly") {
    return (
      <Stack direction="row" alignItems="center" spacing={0.5}>
        <LockOutlinedIcon
          sx={{ fontSize: "0.875rem", color: "var(--palette-primary-blue)" }}
        />
        <ReusableTypography variant="caption" color="primaryBlue">
          {label}
        </ReusableTypography>
      </Stack>
    );
  }
  return (
    <ReusableTypography variant="caption" color="tertiaryBlue">
      {label}
    </ReusableTypography>
  );
};

const SectionCard = ({ letter, title, badge, children, footer }) => (
  <Box
    sx={{
      border: "1px solid var(--palette-primary-blue-20)",
      borderRadius: "var(--radius-lg)",
      p: 2,
    }}
  >
  <Stack
    direction="row"
    justifyContent="space-between"
    alignItems="center"
    spacing={2}
    sx={{ width: "100%" }}
  >
    <Stack
      direction="row"
      spacing={1.25}
      alignItems="center"
      sx={{ flex: 1, minWidth: 0, minHeight: 28 }}
    >
      <Box
        sx={{
          width: 28,
          height: 28,
          borderRadius: "50%",
          backgroundColor: "var(--palette-primary-blue-10)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <ReusableTypography
          fontWeight="bold"
          color="primaryBlue"
          sx={{ lineHeight: 1, m: 0 }}
        >
          {letter}
        </ReusableTypography>
      </Box>
      <ReusableTypography
        fontWeight="semibold"
        color="secondaryDark"
        sx={{
          lineHeight: 1,
          m: 0,
          display: "flex",
          alignItems: "center",
        }}
      >
        {title}
      </ReusableTypography>
    </Stack>
    {badge ? (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          flexShrink: 0,
          minHeight: 28,
        }}
      >
        {badge}
      </Box>
    ) : null}
  </Stack>
  <Box sx={{ mt: 2 }}>{children}</Box>
  {footer ? <Box sx={{ mt: 2 }}>{footer}</Box> : null}
  </Box>
);

const FacultyStudentAcademicDrawer = ({
  open,
  onClose,
  student,
  facultyId,
  collegeId,
  onSaved,
}) => {
  const studentId = student?.id;
  const { data, isPending } = useStudentAcademicMetrics(
    studentId,
    facultyId,
    collegeId,
  );
  const saveMutation = useSaveAcademicMetrics(facultyId, collegeId);
  const isSubmitting = saveMutation.isPending;

  const [formValues, setFormValues] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");

  const metrics = data?.metrics;
  const marksSynced = Boolean(metrics?.avg_marks_synced_from_marks);
  const isFirstTerm = Boolean(metrics?.is_first_term);

  useEffect(() => {
    if (!open) {
      return;
    }
    setFormValues(mapMetricsToForm(metrics));
    setFieldErrors({});
    setFormError("");
  }, [open, metrics]);

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  const handleFieldChange = (field) => (event) => {
    setFormValues((current) => ({
      ...current,
      [field]: event.target.value,
    }));
    setFieldErrors((current) => {
      if (!current[field]) {
        return current;
      }
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const attendancePercentLive = useMemo(() => {
    const total = Number(formValues.totalClasses);
    const attended = Number(formValues.attendedClasses);
    if (Number.isNaN(total) || total <= 0 || Number.isNaN(attended)) {
      return null;
    }
    const attendedClamped = Math.max(0, Math.min(attended, total));
    return Math.round((attendedClamped / total) * 1000) / 10;
  }, [formValues.totalClasses, formValues.attendedClasses]);

  const attendanceCounts = useMemo(() => {
    const total = Number(formValues.totalClasses);
    const attended = Number(formValues.attendedClasses);
    if (Number.isNaN(total) || total <= 0 || Number.isNaN(attended)) {
      return null;
    }
    return {
      attended: Math.max(0, Math.min(attended, total)),
      total,
    };
  }, [formValues.totalClasses, formValues.attendedClasses]);

  const currentAvgForTrend = useMemo(() => {
    if (marksSynced && metrics?.avg_marks != null) {
      return Number(metrics.avg_marks);
    }
    const numeric = Number(formValues.avgMarks);
    return Number.isNaN(numeric) ? null : numeric;
  }, [marksSynced, metrics?.avg_marks, formValues.avgMarks]);

  const computedMarksTrend = useMemo(() => {
    if (isFirstTerm) {
      return 0;
    }
    const previousRaw = formValues.previousTermAvgMarks.trim();
    if (!previousRaw) {
      return null;
    }
    const previous = Number(previousRaw);
    if (Number.isNaN(previous) || currentAvgForTrend === null) {
      return null;
    }
    return Math.round((currentAvgForTrend - previous) * 10) / 10;
  }, [isFirstTerm, formValues.previousTermAvgMarks, currentAvgForTrend]);

  const trendValue = useMemo(() => {
    if (isFirstTerm) {
      return 0;
    }
    if (computedMarksTrend !== null) {
      return computedMarksTrend;
    }
    const numeric = Number(formValues.marksTrend);
    return Number.isNaN(numeric) ? null : numeric;
  }, [isFirstTerm, computedMarksTrend, formValues.marksTrend]);

  const studentChipLine = useMemo(() => {
    const parts = [
      student?.name,
      student?.roll_no,
      student?.studentSubtitle,
    ].filter(Boolean);
    return parts.join(" • ") || "—";
  }, [student]);

  const validate = () => {
    const errors = {};
    const total = Number(formValues.totalClasses);
    const attended = Number(formValues.attendedClasses);

    if (!formValues.totalClasses.trim() && formValues.totalClasses !== "0") {
      errors.totalClasses = "Total classes is required.";
    } else if (Number.isNaN(total) || total < 0) {
      errors.totalClasses = "Enter a valid non-negative number.";
    }

    if (
      !formValues.attendedClasses.trim() &&
      formValues.attendedClasses !== "0"
    ) {
      errors.attendedClasses = "Attended classes is required.";
    } else if (Number.isNaN(attended) || attended < 0) {
      errors.attendedClasses = "Enter a valid non-negative number.";
    } else if (!Number.isNaN(total) && attended > total) {
      errors.attendedClasses = "Cannot exceed total classes.";
    }

    if (!marksSynced) {
      const avg = Number(formValues.avgMarks);
      if (!formValues.avgMarks.trim()) {
        errors.avgMarks = "Average marks is required.";
      } else if (Number.isNaN(avg) || avg < 0 || avg > 100) {
        errors.avgMarks = "Marks must be between 0 and 100.";
      }
    }

    if (!isFirstTerm) {
      const previous = Number(formValues.previousTermAvgMarks);
      if (!formValues.previousTermAvgMarks.trim()) {
        errors.previousTermAvgMarks = "Previous term average is required.";
      } else if (Number.isNaN(previous) || previous < 0 || previous > 100) {
        errors.previousTermAvgMarks = "Enter a value between 0 and 100.";
      }
    }

    return { isValid: Object.keys(errors).length === 0, errors };
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const { isValid, errors } = validate();
    setFieldErrors(errors);
    if (!isValid || !studentId) {
      return;
    }

    const avgMarksToSave = marksSynced
      ? Number(metrics?.avg_marks)
      : Number(formValues.avgMarks);
    const marksTrendToSave = isFirstTerm
      ? 0
      : computedMarksTrend ?? Number(formValues.marksTrend || 0);

    setFormError("");
    try {
      await saveMutation.mutateAsync({
        studentId,
        facultyId,
        collegeId,
        totalClasses: Number(formValues.totalClasses),
        attendedClasses: Number(formValues.attendedClasses),
        avgMarks: avgMarksToSave,
        previousTermAvgMarks: isFirstTerm
          ? null
          : Number(formValues.previousTermAvgMarks),
        assignmentDelayCount: Number(formValues.assignmentDelayCount || 0),
        marksTrend: marksTrendToSave,
        pastFailures: Number(formValues.pastFailures || 0),
      });
      onSaved?.();
      onClose();
    } catch (saveError) {
      setFormError(
        saveError.response?.data?.message ||
          "Could not save academic data. Try again.",
      );
    }
  };

  const trendBadge =
    trendValue === null ? null : trendValue >= 0 ? (
      <ReusableChip
        label={`Improving (+${Math.abs(trendValue).toFixed(1)}%)`}
        sx={{
          height: 24,
          backgroundColor: "var(--color-success-subtle)",
          color: "var(--color-success)",
          border: "none",
        }}
      />
    ) : (
      <ReusableChip
        label={`Declining (${trendValue.toFixed(1)}%)`}
        sx={{
          height: 24,
          backgroundColor: "var(--color-error-subtle)",
          color: "var(--color-error)",
          border: "none",
        }}
      />
    );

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
              Update academic data
            </ReusableTypography>
            <ReusableTypography variant="caption" color="tertiaryBlue">
              Metrics feed risk prediction for this mentee.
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
            mt: 2,
            px: 1.5,
            py: 1,
            borderRadius: "var(--radius-3xl)",
            backgroundColor: "var(--palette-primary-blue-10)",
          }}
        >
          <ReusableTypography variant="caption" color="secondaryDark">
            {studentChipLine}
          </ReusableTypography>
        </Box>

        <Box
          sx={{
            mt: 2,
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            pr: 0.5,
            mr: -0.5,
          }}
        >
          {isPending ? (
            <ReusableTypography color="tertiaryBlue">
              Loading existing data…
            </ReusableTypography>
          ) : (
            <Stack spacing={2.5} sx={{ pb: 2 }}>
              <SectionCard
                letter="A"
                title="Attendance details"
                footer={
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
                        width: "100%",
                        gap: 2,
                      }}
                    >
                      <Stack spacing={0.75} sx={{ alignItems: "flex-start" }}>
                        <ReusableTypography
                          variant="caption"
                          sx={{ color: "rgba(255, 255, 255, 0.55)" }}
                        >
                          Classes attended
                        </ReusableTypography>
                        <Stack direction="row" alignItems="baseline" spacing={0.5}>
                          <ReusableTypography
                            fontWeight="bold"
                            color="white"
                            sx={{ fontSize: "2rem", lineHeight: 1 }}
                          >
                            {attendanceCounts
                              ? attendanceCounts.attended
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
                            {attendanceCounts ? attendanceCounts.total : "—"}
                          </ReusableTypography>
                        </Stack>
                      </Stack>
                      <Stack
                        spacing={0.75}
                        sx={{ alignItems: "flex-end", textAlign: "right" }}
                      >
                        <ReusableTypography
                          variant="caption"
                          sx={{ color: "rgba(255, 255, 255, 0.55)" }}
                        >
                          Attendance percentage
                        </ReusableTypography>
                        <ReusableTypography
                          fontWeight="bold"
                          color="tertiaryBlue"
                          sx={{
                            fontSize: "2rem",
                            lineHeight: 1,
                            ...(attendancePercentLive !== null &&
                            attendancePercentLive < ATTENDANCE_LOW_THRESHOLD
                              ? { color: "var(--color-error)" }
                              : attendancePercentLive !== null
                                ? { color: "var(--color-success)" }
                                : {}),
                          }}
                        >
                          {attendancePercentLive !== null
                            ? `${attendancePercentLive.toFixed(1)}%`
                            : "—"}
                        </ReusableTypography>
                      </Stack>
                    </Box>
                  </Box>
                }
              >
                <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
                  <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                    <ReusableTypography color="secondaryDark" required>
                      Total classes
                    </ReusableTypography>
                    <ReusableTextField
                      value={formValues.totalClasses}
                      onChange={handleFieldChange("totalClasses")}
                      width="100%"
                      type="number"
                      placeholder="e.g. 50"
                      error={Boolean(fieldErrors.totalClasses)}
                      helperText={fieldErrors.totalClasses}
                    />
                  </Stack>
                  <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                    <ReusableTypography color="secondaryDark" required>
                      Classes attended
                    </ReusableTypography>
                    <ReusableTextField
                      value={formValues.attendedClasses}
                      onChange={handleFieldChange("attendedClasses")}
                      width="100%"
                      type="number"
                      placeholder="e.g. 46"
                      error={Boolean(fieldErrors.attendedClasses)}
                      helperText={fieldErrors.attendedClasses}
                    />
                  </Stack>
                </Stack>
              </SectionCard>

              <SectionCard
                letter="B"
                title="Academic performance"
                badge={
                  marksSynced ? (
                    <IconButton
                      component={RouterLink}
                      to="/faculty/marks"
                      aria-label="View in Marks Management"
                      size="small"
                      onClick={handleClose}
                      sx={{ color: "var(--palette-primary-blue)" }}
                    >
                      <OpenInNewOutlinedIcon fontSize="small" />
                    </IconButton>
                  ) : (
                    <SectionBadge label="Editable" variant="editable" />
                  )
                }
              >
                {marksSynced ? (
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
                        width: "100%",
                        gap: 2,
                      }}
                    >
                      <Stack spacing={0.75} sx={{ alignItems: "flex-start" }}>
                        <ReusableTypography
                          variant="caption"
                          sx={{ color: "rgba(255, 255, 255, 0.55)" }}
                        >
                          Average marks
                        </ReusableTypography>
                        <Stack direction="row" alignItems="baseline" spacing={0.5}>
                          <ReusableTypography
                            fontWeight="bold"
                            color="white"
                            sx={{ fontSize: "2rem", lineHeight: 1 }}
                          >
                            {metrics?.avg_marks != null
                              ? Number(metrics.avg_marks).toFixed(1)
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
                      <Stack
                        spacing={0.75}
                        sx={{ alignItems: "flex-end", textAlign: "right" }}
                      >
                        <ReusableTypography
                          variant="caption"
                          sx={{ color: "rgba(255, 255, 255, 0.55)" }}
                        >
                          Marks source
                        </ReusableTypography>
                        <ReusableTypography
                          fontWeight="bold"
                          sx={{
                            fontSize: "1.25rem",
                            lineHeight: 1,
                            color: "var(--color-success)",
                          }}
                        >
                          Synced
                        </ReusableTypography>
                      </Stack>
                    </Box>
                  </Box>
                ) : (
                  <Stack spacing={1}>
                    <ReusableTypography color="secondaryDark" required>
                      Average marks
                    </ReusableTypography>
                    <ReusableTextField
                      value={formValues.avgMarks}
                      onChange={handleFieldChange("avgMarks")}
                      width="100%"
                      type="number"
                      placeholder="0–100"
                      error={Boolean(fieldErrors.avgMarks)}
                      helperText={
                        fieldErrors.avgMarks ||
                        "Enter manually until marks are saved in Marks Management."
                      }
                    />
                  </Stack>
                )}
              </SectionCard>

              <SectionCard letter="C" title="Assignment details">
                <Stack spacing={1}>
                  <ReusableTypography color="secondaryDark">
                    Late assignment count
                  </ReusableTypography>
                  <ReusableTextField
                    value={formValues.assignmentDelayCount}
                    onChange={handleFieldChange("assignmentDelayCount")}
                    width="100%"
                    type="number"
                  />
                </Stack>
              </SectionCard>

              <SectionCard
                letter="D"
                title="Performance trend"
                badge={isFirstTerm ? null : trendBadge}
              >
                <Stack spacing={1.5}>
                  {isFirstTerm ? (
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      Students in their first semester have no previous term
                      average. Trend is recorded as 0.
                    </ReusableTypography>
                  ) : (
                    <>
                      <Stack spacing={1}>
                        <ReusableTypography color="secondaryDark" required>
                          Previous term average (%)
                        </ReusableTypography>
                        <ReusableTextField
                          value={formValues.previousTermAvgMarks}
                          onChange={handleFieldChange("previousTermAvgMarks")}
                          width="100%"
                          type="number"
                          placeholder="0–100"
                          error={Boolean(fieldErrors.previousTermAvgMarks)}
                          helperText={
                            fieldErrors.previousTermAvgMarks ||
                            "Average marks from the student's previous semester or term."
                          }
                        />
                      </Stack>
                    </>
                  )}
                </Stack>
              </SectionCard>

              <SectionCard
                letter="E"
                title="Academic history"
                badge={<SectionBadge label="Sem 1–4 records" />}
              >
                <Stack spacing={1}>
                  <ReusableTypography color="secondaryDark">
                    Past subject failures
                  </ReusableTypography>
                  <ReusableTextField
                    value={formValues.pastFailures}
                    onChange={handleFieldChange("pastFailures")}
                    width="100%"
                    type="number"
                  />
                </Stack>
              </SectionCard>

              {formError ? (
                <ReusableTypography variant="caption" sx={{ color: "error.main" }}>
                  {formError}
                </ReusableTypography>
              ) : null}
            </Stack>
          )}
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
            text="Save changes"
            variant="contained"
            color="var(--palette-secondary-dark)"
            borderRadius="var(--radius-lg)"
            startIcon={<SaveOutlinedIcon />}
            loading={isSubmitting}
            disabled={isSubmitting || isPending}
          />
        </Stack>
      </Box>
    </Drawer>
  );
};

export default FacultyStudentAcademicDrawer;