import { useMemo, useState } from "react";

import {
  ReusableButton,
  ReusableChip,
  ReusableTable,
  ReusableTypography,
} from "@components";
import { Box, Stack } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

import useAuth from "@/hooks/useAuth";
import { useMentorSubjectMarks } from "@/hooks/useStudentMarks";
import { FACULTY_SUBJECT_OPTIONS } from "@/utils/constants/college-admin/facultySubjects";
import { normalizeCollegeId } from "@/utils/college-admin/facultyMentorOptions";
import { aggregateSubjectMarksRow } from "@/utils/faculty/subjectMarks";
import FacultyEnterMarksDrawer from "./FacultyEnterMarksDrawer";

const subjectLabelByValue = FACULTY_SUBJECT_OPTIONS.reduce(
  (accumulator, option) => {
    accumulator[option.value] = option.label;
    return accumulator;
  },
  {},
);

const MarksColumnHeader = ({ title, suffix, align = "left" }) => (
  <Stack
    spacing={0.25}
    sx={{
      alignItems:
        align === "center"
          ? "center"
          : align === "right"
            ? "flex-end"
            : "flex-start",
    }}
  >
    <ReusableTypography
      fontWeight="semibold"
      color="placeholder"
      sx={{ fontSize: "0.6875rem", letterSpacing: "0.04em" }}
    >
      {title}
    </ReusableTypography>
    {suffix ? (
      <ReusableTypography
        color="placeholder"
        sx={{ fontSize: "0.625rem", fontWeight: 400, opacity: 0.85 }}
      >
        {suffix}
      </ReusableTypography>
    ) : null}
  </Stack>
);

const formatSubjects = (subjects) => {
  if (!Array.isArray(subjects) || subjects.length === 0) {
    return "—";
  }
  return subjects
    .map((value) => subjectLabelByValue[value] ?? value)
    .join(", ");
};

const formatMark = (value) =>
  value === null || value === undefined || value === "" ? "—" : value;

const mapMenteesToRows = (mentees) =>
  (mentees || []).map((mentee) => {
    const aggregate = aggregateSubjectMarksRow(mentee.subject_marks);
    const riskAvg =
      mentee.aggregate_avg_marks != null
        ? Math.round(mentee.aggregate_avg_marks * 10) / 10
        : aggregate.total;

    return {
      id: mentee.id,
      name: mentee.name ?? "—",
      rollNo: mentee.roll_no ?? "—",
      subjects: formatSubjects(mentee.subjects),
      internal1: formatMark(aggregate.internal1),
      internal2: formatMark(aggregate.internal2),
      quiz: formatMark(aggregate.quiz),
      semExam: formatMark(aggregate.semExam),
      total: formatMark(riskAvg),
      average:
        riskAvg === null || riskAvg === undefined
          ? "—"
          : `${Math.round(riskAvg * 10) / 10}%`,
      marksStatus: aggregate.marksStatus,
      mentee,
    };
  });

const MarksManagement = () => {
  const { user } = useAuth();
  const collegeId = useMemo(
    () => normalizeCollegeId(user?.college_id),
    [user?.college_id],
  );
  const facultyId = user?.id;

  const { data, isPending } = useMentorSubjectMarks(
    facultyId,
    collegeId,
  );

  const [drawerStudent, setDrawerStudent] = useState(null);

  const columnData = useMemo(
    () => [
      { id: "name", label: "Name" },
      { id: "rollNo", label: "Roll no." },
      { id: "subjects", label: "Subjects" },
      {
        id: "internal1",
        align: "center",
        renderHeader: () => (
          <MarksColumnHeader
            title="Internal 1"
            suffix="(avg /20)"
            align="center"
          />
        ),
      },
      {
        id: "internal2",
        align: "center",
        renderHeader: () => (
          <MarksColumnHeader
            title="Internal 2"
            suffix="(avg /20)"
            align="center"
          />
        ),
      },
      {
        id: "quiz",
        align: "center",
        renderHeader: () => (
          <MarksColumnHeader title="Quiz" suffix="(avg /10)" align="center" />
        ),
      },
      {
        id: "semExam",
        align: "center",
        renderHeader: () => (
          <MarksColumnHeader
            title="Sem exam"
            suffix="(avg /50)"
            align="center"
          />
        ),
      },
      {
        id: "total",
        align: "center",
        renderHeader: () => (
          <MarksColumnHeader
            title="Total"
            suffix="(mean /100)"
            align="center"
          />
        ),
      },
      {
        id: "average",
        align: "center",
        renderHeader: () => (
          <MarksColumnHeader title="Average" suffix="(%)" align="center" />
        ),
      },
      {
        id: "marksStatus",
        label: "Status",
        align: "center",
        render: (row) => <ReusableChip label={row.marksStatus} />,
      },
      {
        id: "actions",
        label: "Actions",
        align: "center",
        render: (row) => (
          <ReusableButton
            text="Enter marks"
            variant="outlined"
            size="small"
            startIcon={<EditOutlinedIcon />}
            onClick={() => setDrawerStudent(row.mentee)}
          />
        ),
      },
    ],
    [],
  );

  const menteeRows = useMemo(
    () => mapMenteesToRows(data?.students),
    [data?.students],
  );

  const loading = Boolean(collegeId) && isPending;

  return (
    <Box>
      <Stack spacing={1} sx={{ mb: 3 }}>
        <ReusableTypography variant="h1" color="secondaryDark">
          Marks management
        </ReusableTypography>
        <ReusableTypography color="primaryBlue">
          Record marks per enrolled subject.
        </ReusableTypography>
      </Stack>

      <ReusableTable
        columnData={columnData}
        rowData={menteeRows}
        loading={loading}
        emptyMessage="No students are assigned to you as mentor."
        width="100%"
        defaultRowsPerPage={10}
        sx={{
          "& .MuiTableContainer-root": {
            overflowX: "auto",
          },
        }}
      />

      <FacultyEnterMarksDrawer
        open={Boolean(drawerStudent)}
        student={drawerStudent}
        facultyId={facultyId}
        collegeId={collegeId}
        onClose={() => setDrawerStudent(null)}
      />
    </Box>
  );
};

export default MarksManagement;