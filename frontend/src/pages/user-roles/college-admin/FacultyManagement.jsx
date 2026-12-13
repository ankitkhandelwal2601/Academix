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

import useAuth from "@/hooks/useAuth";
import useCollege from "@/hooks/useCollege";
import useCollegeFaculty, {
  collegeFacultyQueryKey,
} from "@/hooks/useCollegeFaculty";
import { deleteCollegeFaculty } from "@/services/facultyService";
import NewFacultyDrawer from "@/pages/user-roles/college-admin/NewFacultyDrawer";
import { FACULTY_DEPARTMENT_GROUPS } from "@/utils/constants/college-admin/facultyDepartments";
import { filterByAdminCollege } from "@/utils/college-admin/collegeMemberFilters";
import { normalizeCollegeId } from "@/utils/college-admin/facultyMentorOptions";

const departmentLabelByValue = FACULTY_DEPARTMENT_GROUPS.flatMap(
  (group) => group.options ?? [],
).reduce((accumulator, option) => {
  accumulator[option.value] = option.label;
  return accumulator;
}, {});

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

const mapFacultyToRows = (facultyList) =>
  facultyList.map((member) => ({
    id: member.id,
    name: member.name ?? "—",
    email: member.email ?? "—",
    statusLabel: formatStatus(member.status),
    statusRaw: member.status,
    dateOfJoin: formatJoinedDate(
      member.date_of_joining ?? member.dateOfJoining ?? member.created_at,
    ),
    employeeId: member.employee_id ?? member.employeeId ?? "—",
    department: formatDepartment(member.department),
  }));

const getQueryErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Could not load faculty. Make sure the backend is running.";

const FacultyManagement = () => {
  const { user } = useAuth();
  const collegeId = useMemo(
    () => normalizeCollegeId(user?.college_id),
    [user?.college_id],
  );
  const queryClient = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerSession, setDrawerSession] = useState(0);
  const [drawerMode, setDrawerMode] = useState("create");
  const [facultyToEdit, setFacultyToEdit] = useState(null);
  const [tablePageResetKey, setTablePageResetKey] = useState(0);
  const [deletingFacultyId, setDeletingFacultyId] = useState(null);

  const { data: collegeProfile } = useCollege(collegeId);
  const collegeCode = collegeProfile?.college?.college_code ?? "";

  const { data, isPending, isError, error } = useCollegeFaculty(
    collegeId,
    collegeCode,
  );

  const handleFacultySaved = async (payload, { isEdit: wasEdit } = {}) => {
    if (!collegeId) {
      return;
    }

    const saved = payload?.user ?? payload;
    if (!wasEdit && saved?.id) {
      queryClient.setQueryData(
        collegeFacultyQueryKey(collegeId, collegeCode),
        (previous) => {
        const faculty = previous?.faculty ?? [];
        if (faculty.some((member) => member.id === saved.id)) {
          return previous;
        }

        const nextFaculty = [
          ...faculty,
          {
            id: saved.id,
            name: saved.name,
            email: saved.email,
            status: saved.status ?? "active",
            employee_id: saved.employee_id,
            department: saved.department,
            date_of_joining: saved.date_of_joining,
            phone: saved.phone,
            designation: saved.designation,
            subjects: saved.subjects,
            classrooms: saved.classrooms,
            created_at: new Date().toISOString(),
          },
        ].sort((left, right) =>
          (left.name ?? "").localeCompare(right.name ?? "", undefined, {
            sensitivity: "base",
          }),
        );

        return { faculty: nextFaculty };
        },
      );
      setTablePageResetKey((current) => current + 1);
    }

    await queryClient.refetchQueries({
      queryKey: collegeFacultyQueryKey(collegeId, collegeCode),
    });
  };

  const openCreateDrawer = useCallback(() => {
    setFacultyToEdit(null);
    setDrawerMode("create");
    setDrawerSession((current) => current + 1);
    setDrawerOpen(true);
  }, []);

  const openEditDrawer = useCallback(
    (facultyId) => {
      const member = data?.faculty?.find((item) => item.id === facultyId);
      if (!member) {
        return;
      }
      setFacultyToEdit(member);
      setDrawerMode("edit");
      setDrawerSession((current) => current + 1);
      setDrawerOpen(true);
    },
    [data?.faculty],
  );

  const handleDeleteFaculty = useCallback(
    async (row) => {
      if (!collegeId || deletingFacultyId != null) {
        return;
      }

      const confirmDelete = window.confirm(
        `Delete ${row.name}? This cannot be undone.`,
      );
      if (!confirmDelete) {
        return;
      }

      setDeletingFacultyId(row.id);
      try {
        await deleteCollegeFaculty({ facultyId: row.id, collegeId });
        await queryClient.refetchQueries({
          queryKey: collegeFacultyQueryKey(collegeId, collegeCode),
        });
      } catch (deleteError) {
        const message =
          deleteError.response?.data?.message ||
          "Could not delete faculty. Try again.";
        window.alert(message);
      } finally {
        setDeletingFacultyId(null);
      }
    },
    [collegeId, collegeCode, deletingFacultyId, queryClient],
  );

  const facultyColumnData = useMemo(
    () => [
      { id: "name", label: "Name" },
      { id: "email", label: "Email" },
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
      { id: "employeeId", label: "Employee ID" },
      { id: "department", label: "Department" },
      {
        id: "actions",
        label: "Actions",
        align: "center",
        render: (row) => (
          <Stack direction="row" spacing={0.25} justifyContent="center">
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
              disabled={deletingFacultyId === row.id}
              onClick={() => handleDeleteFaculty(row)}
              sx={{ color: "var(--color-error, #d32f2f)" }}
            >
              <DeleteOutlineOutlinedIcon fontSize="small" />
            </IconButton>
          </Stack>
        ),
      },
    ],
    [deletingFacultyId, handleDeleteFaculty, openEditDrawer],
  );

  const scopedFaculty = useMemo(
    () => filterByAdminCollege(data?.faculty, collegeId, collegeCode),
    [collegeCode, collegeId, data?.faculty],
  );

  const rowData = useMemo(
    () => mapFacultyToRows(scopedFaculty),
    [scopedFaculty],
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
            Faculty Management
          </ReusableTypography>
          <ReusableTypography color="primaryBlue">
            Manage faculty members, their details, and performance.
          </ReusableTypography>
          {loadError ? (
            <ReusableTypography variant="caption" sx={{ color: "error.main" }}>
              {loadError}
            </ReusableTypography>
          ) : null}
        </Stack>
        <ReusableButton
          text="Add New Faculty"
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={openCreateDrawer}
        />
      </Box>

      <NewFacultyDrawer
        key={drawerSession}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        collegeId={collegeId}
        createdBy={user?.id}
        mode={drawerMode}
        facultyToEdit={facultyToEdit}
        collegeCode={collegeCode}
        onSaved={handleFacultySaved}
      />

      <ReusableTable
        key={`faculty-table-${tablePageResetKey}`}
        columnData={facultyColumnData}
        rowData={rowData}
        loading={loading}
        emptyMessage="No faculty found for this college."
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

export default FacultyManagement;