import { useCallback, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ReusableButton,
  ReusableChip,
  ReusableTable,
  ReusableTypography,
} from "@components";
import { Box, IconButton, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";

import useAuth from "@/hooks/useAuth";
import useCollege from "@/hooks/useCollege";
import useCollegeStudents, {
  collegeStudentsQueryKey,
} from "@/hooks/useCollegeStudents";
import NewStudentDrawer from "@/pages/user-roles/college-admin/NewStudentDrawer";
import FacultyStudentAcademicDrawer from "@/pages/user-roles/faculty/FacultyStudentAcademicDrawer";
import { deleteCollegeStudent } from "@/services/studentService";
import { FACULTY_DEPARTMENT_GROUPS } from "@/utils/constants/college-admin/facultyDepartments";
import { STUDENT_PROGRAMME_OPTIONS } from "@/utils/constants/college-admin/studentProgrammes";
import { STUDENT_SECTION_OPTIONS } from "@/utils/constants/college-admin/studentSections";
import {
  filterByAdminCollege,
  filterStudentsByMentor,
} from "@/utils/college-admin/collegeMemberFilters";
import { normalizeCollegeId } from "@/utils/college-admin/facultyMentorOptions";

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

const formatStatus = (status) => {
  if (!status) {
    return "—";
  }
  return status.charAt(0).toUpperCase() + status.slice(1);
};

const formatJoinedDate = (dateValue) => {
  if (!dateValue) {
    return "—";
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    const [year, month, day] = dateValue.split("-").map(Number);
    const localDate = new Date(year, month - 1, day);
    return localDate.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    return dateValue;
  }
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatDepartment = (departmentValue) => {
  if (!departmentValue) {
    return "—";
  }
  return departmentLabelByValue[departmentValue] ?? departmentValue;
};

const mapStudentsToRows = (studentList) =>
  studentList.map((member) => ({
    id: member.id,
    name: member.name ?? "—",
    email: member.email ?? "—",
    rollNo: member.roll_no ?? "—",
    statusLabel: formatStatus(member.status),
    statusRaw: member.status,
    dateOfJoin: formatJoinedDate(
      member.date_of_joining ?? member.created_at,
    ),
    department: formatDepartment(member.department),
    programme: programmeLabelByValue[member.programme] ?? member.programme ?? "—",
    sectionBatch:
      sectionLabelByValue[member.section_batch] ?? member.section_batch ?? "—",
    mentor: member.mentor_name ?? "—",
  }));

const getQueryErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Could not load students. Make sure the backend is running.";

const StudentManagement = () => {
  const { user } = useAuth();
  const collegeId = useMemo(
    () => normalizeCollegeId(user?.college_id),
    [user?.college_id],
  );
  const facultyId = user?.id;
  const queryClient = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerSession, setDrawerSession] = useState(0);
  const [drawerMode, setDrawerMode] = useState("create");
  const [academicDrawerOpen, setAcademicDrawerOpen] = useState(false);
  const [studentForAcademic, setStudentForAcademic] = useState(null);
  const [studentToEdit, setStudentToEdit] = useState(null);
  const [tablePageResetKey, setTablePageResetKey] = useState(0);
  const [deletingStudentId, setDeletingStudentId] = useState(null);

  const { data: collegeProfile } = useCollege(collegeId);
  const collegeCode = collegeProfile?.college?.college_code ?? "";

  const { data, isPending, isError, error } = useCollegeStudents(
    collegeId,
    collegeCode,
    facultyId,
  );

  const facultyMentorOptions = useMemo(() => {
    if (!facultyId || !user?.name) {
      return [];
    }
    return [{ label: user.name, value: String(facultyId) }];
  }, [facultyId, user]);

  const handleStudentSaved = async (payload, { isEdit: wasEdit } = {}) => {
    if (!collegeId) {
      return;
    }

    const saved = payload?.user ?? payload;
    if (!wasEdit && saved?.id) {
      queryClient.setQueryData(
        collegeStudentsQueryKey(collegeId, collegeCode, facultyId),
        (previous) => {
        const students = previous?.students ?? [];
        if (students.some((member) => member.id === saved.id)) {
          return previous;
        }

        const nextStudents = [
          ...students,
          {
            id: saved.id,
            name: saved.name,
            email: saved.email,
            roll_no: saved.roll_no,
            status: saved.status ?? "active",
            department: saved.department,
            date_of_joining: saved.date_of_joining,
            phone: saved.phone,
            programme: saved.programme,
            current_semester: saved.current_semester,
            section_batch: saved.section_batch,
            subjects: saved.subjects,
            mentor_id: saved.mentor_id,
            mentor_name: saved.mentor_name,
            created_at: new Date().toISOString(),
          },
        ].sort((left, right) =>
          (left.name ?? "").localeCompare(right.name ?? "", undefined, {
            sensitivity: "base",
          }),
        );

        return { students: nextStudents };
        },
      );
      setTablePageResetKey((current) => current + 1);
    }

    await queryClient.refetchQueries({
      queryKey: collegeStudentsQueryKey(collegeId, collegeCode, facultyId),
    });
  };

  const openCreateDrawer = useCallback(() => {
    setStudentToEdit(null);
    setDrawerMode("create");
    setDrawerSession((current) => current + 1);
    setDrawerOpen(true);
  }, []);

  const openAcademicDrawer = useCallback((row) => {
    const member = data?.students?.find((item) => item.id === row.id);
    setStudentForAcademic(
      member ?? { id: row.id, name: row.name, roll_no: row.rollNo },
    );
    setAcademicDrawerOpen(true);
  }, [data?.students]);

  const openEditDrawer = useCallback(
    (studentId) => {
      const member = data?.students?.find((item) => item.id === studentId);
      if (!member) {
        return;
      }
      setStudentToEdit(member);
      setDrawerMode("edit");
      setDrawerSession((current) => current + 1);
      setDrawerOpen(true);
    },
    [data?.students],
  );

  const handleDeleteStudent = useCallback(
    async (row) => {
      if (!collegeId || deletingStudentId != null) {
        return;
      }

      const confirmDelete = window.confirm(
        `Delete ${row.name}? This cannot be undone.`,
      );
      if (!confirmDelete) {
        return;
      }

      setDeletingStudentId(row.id);
      try {
        await deleteCollegeStudent({ studentId: row.id, collegeId });
        await queryClient.refetchQueries({
          queryKey: collegeStudentsQueryKey(collegeId, collegeCode, facultyId),
        });
      } catch (deleteError) {
        const message =
          deleteError.response?.data?.message ||
          "Could not delete student. Try again.";
        window.alert(message);
      } finally {
        setDeletingStudentId(null);
      }
    },
    [collegeId, collegeCode, facultyId, deletingStudentId, queryClient],
  );

  const studentColumnData = useMemo(
    () => [
      { id: "name", label: "Name" },
      { id: "email", label: "Email" },
      { id: "rollNo", label: "Roll No." },
      { id: "programme", label: "Programme" },
      { id: "sectionBatch", label: "Section" },
      { id: "mentor", label: "Mentor" },
      {
        id: "status",
        label: "Status",
        align: "center",
        render: (row) => {
          if (!row.statusRaw) {
            return "—";
          }
          return <ReusableChip label={row.statusLabel} border />;
        },
      },
      { id: "dateOfJoin", label: "Date of Join." },
      { id: "department", label: "Department" },
      {
        id: "actions",
        label: "Actions",
        align: "center",
        render: (row) => (
          <Stack direction="row" spacing={0.25} justifyContent="center">
            <IconButton
              aria-label={`Academic data for ${row.name}`}
              size="small"
              onClick={() => openAcademicDrawer(row)}
              sx={{ color: "var(--palette-muted-lavender)" }}
            >
              <BarChartOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton
              aria-label={`Edit ${row.name}`}
              size="small"
              onClick={() => openEditDrawer(row.id)}
              sx={{ color: "var(--palette-primary-blue)" }}
            >
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton
              aria-label={`Delete ${row.name}`}
              size="small"
              disabled={deletingStudentId === row.id}
              onClick={() => handleDeleteStudent(row)}
              sx={{ color: "var(--color-error, #d32f2f)" }}
            >
              <DeleteOutlineOutlinedIcon fontSize="small" />
            </IconButton>
          </Stack>
        ),
      },
    ],
    [deletingStudentId, handleDeleteStudent, openAcademicDrawer, openEditDrawer],
  );

  const scopedStudents = useMemo(() => {
    const sameCollege = filterByAdminCollege(
      data?.students,
      collegeId,
      collegeCode,
    );
    return filterStudentsByMentor(sameCollege, facultyId);
  }, [collegeCode, collegeId, data?.students, facultyId]);

  const rowData = useMemo(
    () => mapStudentsToRows(scopedStudents),
    [scopedStudents],
  );

  const loadError = !collegeId
    ? "No college is linked to this account."
    : !collegeCode && !isPending
      ? "Could not resolve your college code."
      : isError
        ? getQueryErrorMessage(error)
        : "";

  const loading = Boolean(collegeId) && Boolean(collegeCode) && isPending;

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Stack direction="column" spacing={1}>
          <ReusableTypography variant="h1" color="secondaryDark">
            Student Management
          </ReusableTypography>
          <ReusableTypography color="primaryBlue">
            Students in your college assigned to you as mentor.
          </ReusableTypography>
          {loadError ? (
            <ReusableTypography variant="caption" sx={{ color: "error.main" }}>
              {loadError}
            </ReusableTypography>
          ) : null}
        </Stack>
        <ReusableButton
          text="Add New Student"
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={openCreateDrawer}
        />
      </Box>

      <FacultyStudentAcademicDrawer
        open={academicDrawerOpen}
        onClose={() => setAcademicDrawerOpen(false)}
        student={studentForAcademic}
        facultyId={facultyId}
        collegeId={collegeId}
      />

      <NewStudentDrawer
        key={drawerSession}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        collegeId={collegeId}
        createdBy={user?.id}
        mode={drawerMode}
        studentToEdit={studentToEdit}
        facultyMentorOptions={facultyMentorOptions}
        collegeCode={collegeCode}
        defaultMentorId={facultyId}
        onSaved={handleStudentSaved}
      />

      <ReusableTable
        key={`faculty-student-table-${tablePageResetKey}`}
        columnData={studentColumnData}
        rowData={rowData}
        loading={loading}
        emptyMessage="No students are assigned to you as mentor."
        width="100%"
        defaultRowsPerPage={8}
        sx={{
          mt: 4,
          "& .MuiTableContainer-root": {
            overflowX: "auto",
          },
        }}
      />
    </Box>
  );
};

export default StudentManagement;