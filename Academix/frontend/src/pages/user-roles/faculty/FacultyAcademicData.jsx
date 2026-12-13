import { useCallback, useMemo, useState } from "react";

import {
  ReusableButton,
  ReusableChip,
  ReusableTable,
  ReusableTypography,
} from "@components";
import { Box, Stack } from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";

import useAuth from "@/hooks/useAuth";
import useCollege from "@/hooks/useCollege";
import { useFacultyAcademicMetricsList } from "@/hooks/useAcademicMetrics";
import FacultyStudentAcademicDrawer from "@/pages/user-roles/faculty/FacultyStudentAcademicDrawer";
import { FACULTY_DEPARTMENT_GROUPS } from "@/utils/constants/college-admin/facultyDepartments";
import { STUDENT_PROGRAMME_OPTIONS } from "@/utils/constants/college-admin/studentProgrammes";
import { STUDENT_SECTION_OPTIONS } from "@/utils/constants/college-admin/studentSections";
import { STUDENT_SEMESTER_OPTIONS } from "@/utils/constants/college-admin/studentSemesters";

const ATTENDANCE_LOW_THRESHOLD = 75;

const departmentLabelByValue = FACULTY_DEPARTMENT_GROUPS.flatMap(
  (group) => group.options ?? [],
).reduce((accumulator, option) => {
  accumulator[option.value] = option.label;
  return accumulator;
}, {});

const programmeLabelByValue = STUDENT_PROGRAMME_OPTIONS.reduce(
  (accumulator, option) => {
    accumulator[option.value] = option.label;
    return accumulator;
  },
  {},
);

const sectionLabelByValue = STUDENT_SECTION_OPTIONS.reduce(
  (accumulator, option) => {
    accumulator[option.value] = option.label;
    return accumulator;
  },
  {},
);

const semesterLabelByValue = STUDENT_SEMESTER_OPTIONS.reduce(
  (accumulator, option) => {
    accumulator[option.value] = option.label;
    return accumulator;
  },
  {},
);

const formatDepartmentShort = (value) => {
  const label = departmentLabelByValue[value] ?? value ?? "";
  if (!label) {
    return "";
  }
  const acronym = label
    .split(/[\s/]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
  return acronym || label;
};

const formatYearSemester = (value) => {
  const label = semesterLabelByValue[value] ?? value ?? "";
  if (!label) {
    return "";
  }
  const yearMatch = label.match(/Year\s+(\d+)/i);
  if (yearMatch) {
    const year = Number(yearMatch[1]);
    const suffix =
      year === 1 ? "st" : year === 2 ? "nd" : year === 3 ? "rd" : "th";
    return `${year}${suffix} Yr`;
  }
  return label.replace(/^Semester\s+/i, "Sem ");
};

const formatStudentSubtitle = (row) => {
  const dept = formatDepartmentShort(row.department);
  const yearPart = formatYearSemester(row.current_semester);
  const section =
    sectionLabelByValue[row.section_batch] ?? row.section_batch ?? "";
  const sectionPart = section ? `(${section})` : "";

  const lead = [dept, yearPart].filter(Boolean).join(" - ");
  if (!lead && !sectionPart) {
    const programme = programmeLabelByValue[row.programme] ?? row.programme;
    return programme || "—";
  }
  return [lead, sectionPart].filter(Boolean).join(" ");
};

const ColumnHeader = ({
  label,
  showLock = false,
  center = false,
}) => (
  <Stack
    direction="row"
    alignItems="center"
    justifyContent={center ? "center" : "flex-start"}
    spacing={0.5}
    sx={{ width: "100%" }}
  >
    <ReusableTypography
      color="placeholder"
      sx={{ fontSize: "inherit", fontWeight: "inherit" }}
    >
      {label}
    </ReusableTypography>
    {showLock ? (
      <LockOutlinedIcon
        sx={{ fontSize: "0.875rem", color: "var(--palette-primary-blue)" }}
      />
    ) : null}
  </Stack>
);

const MarksTrendChip = ({ value }) => {
  if (value === null || value === undefined || value === "") {
    return "—";
  }
  const numeric = Number(value);
  if (Number.isNaN(numeric)) {
    return "—";
  }
  const label = `${numeric >= 0 ? "+" : ""}${numeric.toFixed(1)}%`;
  const isPositive = numeric >= 0;
  return (
    <ReusableChip
      label={label}
      border
      sx={
        isPositive
          ? {
              backgroundColor: "var(--color-success-subtle)",
              color: "var(--color-success)",
              border: "1px solid var(--color-success)",
            }
          : {
              backgroundColor: "var(--color-error-subtle)",
              color: "var(--color-error)",
              border: "1px solid var(--color-error)",
            }
      }
    />
  );
};

const FacultyAcademicData = () => {
  const { user } = useAuth();
  const collegeId = user?.college_id;
  const facultyId = user?.id;
  const { data: collegeProfile } = useCollege(collegeId);

  const { data, isPending, isError, error, refetch } =
    useFacultyAcademicMetricsList(facultyId, collegeId);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const openDrawer = useCallback((student) => {
    setSelectedStudent(student);
    setDrawerOpen(true);
  }, []);

  const students = data?.students ?? [];

  const rowData = useMemo(
    () =>
      students.map((row) => {
        const attendancePercent =
          row.has_metrics && row.attendance_percent != null
            ? Number(row.attendance_percent)
            : null;
        const isLowAttendance =
          attendancePercent !== null && attendancePercent < ATTENDANCE_LOW_THRESHOLD;

        return {
          id: row.student_id,
          name: row.name,
          studentSubtitle: formatStudentSubtitle(row),
          rollNo: row.roll_no || "—",
          attendancePercent,
          attendanceDisplay:
            attendancePercent !== null ? `${attendancePercent.toFixed(1)}%` : "—",
          isLowAttendance,
          avgMarks:
            row.avg_marks != null ? Number(row.avg_marks) : null,
          avgMarksDisplay:
            row.avg_marks != null ? `${Number(row.avg_marks).toFixed(1)}%` : "—",
          delays:
            row.assignment_delay_count != null
              ? Number(row.assignment_delay_count)
              : null,
          marksTrend:
            row.marks_trend != null ? Number(row.marks_trend) : null,
          pastFailures:
            row.past_failures != null ? Number(row.past_failures) : null,
          statusLabel: row.data_complete ? "Completed" : "Pending",
          statusRaw: row.data_complete ? "completed" : "pending",
          raw: row,
        };
      }),
    [students],
  );

  const columnData = useMemo(
    () => [
      {
        id: "name",
        label: "Student name",
        render: (row) => (
          <Stack spacing={0.25}>
            <ReusableTypography fontWeight="semibold" color="secondaryDark">
              {row.name}
            </ReusableTypography>
            <ReusableTypography variant="caption" color="placeholder">
              {row.studentSubtitle}
            </ReusableTypography>
          </Stack>
        ),
      },
      { id: "rollNo", label: "Roll no." },
      {
        id: "attendance",
        align: "center",
        renderHeader: () => (
          <ColumnHeader label="Attendance" center />
        ),
        render: (row) => (
          <ReusableTypography
            sx={{
              color: row.isLowAttendance
                ? "var(--color-error)"
                : "var(--color-text-secondary)",
              fontWeight: row.isLowAttendance ? 600 : 400,
            }}
          >
            {row.attendanceDisplay}
          </ReusableTypography>
        ),
      },
      {
        id: "avgMarks",
        align: "center",
        renderHeader: () => (
          <ColumnHeader label="Average marks" showLock center />
        ),
        render: (row) =>
          row.avgMarks === null ? (
            "—"
          ) : (
            <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
              <Stack
                direction="row"
                alignItems="center"
                spacing={0.75}
                sx={{
                  display: "inline-flex",
                  px: 1.25,
                  py: 0.5,
                  borderRadius: "var(--radius-3xl)",
                  backgroundColor: "var(--palette-primary-blue-10)",
                }}
              >
                <LockOutlinedIcon
                  sx={{
                    fontSize: "0.875rem",
                    color: "var(--palette-primary-blue)",
                  }}
                />
                <ReusableTypography color="secondaryDark" fontWeight="semibold">
                  {row.avgMarksDisplay}
                </ReusableTypography>
              </Stack>
            </Box>
          ),
      },
      {
        id: "delays",
        align: "center",
        renderHeader: () => (
          <ColumnHeader label="Late assign." center />
        ),
        render: (row) => (
          <ReusableTypography
            sx={{
              color:
                row.delays != null && row.delays > 0
                  ? "var(--color-warning)"
                  : "var(--color-text-secondary)",
              fontWeight: row.delays != null && row.delays > 0 ? 600 : 400,
            }}
          >
            {row.delays ?? "—"}
          </ReusableTypography>
        ),
      },
      {
        id: "marksTrend",
        align: "center",
        renderHeader: () => (
          <ColumnHeader label="Marks trend" center />
        ),
        render: (row) => (
          <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
            <MarksTrendChip value={row.marksTrend} />
          </Box>
        ),
      },
      {
        id: "pastFailures",
        align: "center",
        renderHeader: () => (
          <ColumnHeader label="Past failures" center />
        ),
        render: (row) => (
          <ReusableTypography
            sx={{
              color:
                row.pastFailures != null && row.pastFailures > 0
                  ? "var(--color-error)"
                  : "var(--color-text-secondary)",
              fontWeight:
                row.pastFailures != null && row.pastFailures > 0 ? 600 : 400,
            }}
          >
            {row.pastFailures ?? "—"}
          </ReusableTypography>
        ),
      },
      {
        id: "status",
        label: "Data status",
        align: "center",
        render: (row) => (
          <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
            <ReusableChip label={row.statusLabel} icon border />
          </Box>
        ),
      },
      {
        id: "actions",
        label: "Actions",
        align: "center",
        render: (row) => (
          <ReusableButton
            text="Update"
            variant="outlined"
            size="small"
            startIcon={<TuneOutlinedIcon />}
            onClick={() =>
              openDrawer({
                id: row.id,
                name: row.name,
                roll_no: row.rollNo,
                studentSubtitle: row.studentSubtitle,
              })
            }
          />
        ),
      },
    ],
    [openDrawer],
  );

  const loadError = !collegeId
    ? "No college is linked to this account."
    : isError
      ? error?.response?.data?.message || "Could not load academic records."
      : "";

  return (
    <Box>
      <Stack spacing={1} sx={{ mb: 3 }}>
        <ReusableTypography variant="h1" color="secondaryDark">
          Academic data
        </ReusableTypography>
        <ReusableTypography color="primaryBlue">
          Enter attendance, marks, and assignment metrics for your mentees.
          Risk Prediction uses this data for each student.
        </ReusableTypography>
        {collegeProfile?.college?.college_code ? (
          <ReusableTypography variant="caption" color="tertiaryBlue">
            College {collegeProfile.college.college_code}
          </ReusableTypography>
        ) : null}
        {loadError ? (
          <ReusableTypography variant="caption" sx={{ color: "error.main" }}>
            {loadError}
          </ReusableTypography>
        ) : null}
      </Stack>

      <ReusableTable
        columnData={columnData}
        rowData={rowData}
        loading={Boolean(collegeId) && isPending}
        emptyMessage="No mentees found. Assign students to yourself as mentor first."
        width="100%"
        defaultRowsPerPage={8}
        sx={{
          "& .MuiTableContainer-root": {
            overflowX: "auto",
          },
        }}
      />

      <FacultyStudentAcademicDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        student={selectedStudent}
        facultyId={facultyId}
        collegeId={collegeId}
        onSaved={() => refetch()}
      />
    </Box>
  );
};

export default FacultyAcademicData;