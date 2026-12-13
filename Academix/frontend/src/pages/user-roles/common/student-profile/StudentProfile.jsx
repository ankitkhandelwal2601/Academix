import { Box, CircularProgress, Divider, Grid, Stack } from "@mui/material";

import { ReusableTypography } from "@components";
import useAuth from "@/hooks/useAuth";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import { normalizeCollegeId } from "@/utils/college-admin/facultyMentorOptions";
import { FACULTY_DEPARTMENT_GROUPS } from "@/utils/constants/college-admin/facultyDepartments";
import { STUDENT_PROGRAMME_OPTIONS } from "@/utils/constants/college-admin/studentProgrammes";
import { STUDENT_SECTION_OPTIONS } from "@/utils/constants/college-admin/studentSections";
import { STUDENT_SEMESTER_OPTIONS } from "@/utils/constants/college-admin/studentSemesters";

const DEPARTMENT_OPTIONS = FACULTY_DEPARTMENT_GROUPS.flatMap(
  (group) => group.options ?? [],
);

const findLabel = (options, value) => {
  if (!value) {
    return null;
  }
  return options.find((option) => option.value === value)?.label ?? value;
};

const getInitials = (name) => {
  if (!name) {
    return "ST";
  }
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
};

const cardSx = {
  bgcolor: "var(--color-white)",
  border: "1px solid var(--palette-primary-blue-20)",
  borderRadius: "var(--radius-2xl)",
  p: 2.5,
};

const StatusChip = ({ status }) => {
  const isActive = status === "active";
  const color = isActive ? "var(--color-success)" : "var(--color-warning)";
  const background = isActive
    ? "var(--color-success-subtle)"
    : "var(--color-warning-subtle)";
  const label = isActive
    ? "Active student account"
    : status
      ? `Account ${status}`
      : "Student account";

  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.75,
        px: 1.5,
        py: 0.5,
        borderRadius: "var(--radius-3xl)",
        bgcolor: background,
        border: `1px solid ${color}`,
      }}
    >
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          bgcolor: color,
          flexShrink: 0,
        }}
      />
      <ReusableTypography
        variant="caption"
        fontWeight="semibold"
        sx={{ color }}
      >
        {label}
      </ReusableTypography>
    </Box>
  );
};

const ProfileTile = ({ label, value }) => (
  <Box
    sx={{
      height: "100%",
      p: 1.75,
      borderRadius: "var(--radius-xl)",
      bgcolor: "var(--color-white)",
      border: "1px solid var(--palette-primary-blue-20)",
    }}
  >
    <ReusableTypography variant="caption" color="tertiaryBlue">
      {label}
    </ReusableTypography>
    <ReusableTypography fontWeight="semibold" color="secondaryDark">
      {value || "—"}
    </ReusableTypography>
  </Box>
);

const StudentProfile = () => {
  const { user } = useAuth();
  const collegeId = normalizeCollegeId(user?.college_id);
  const {
    data: profile,
    isPending,
    isError,
    error,
  } = useStudentProfile(user?.id, collegeId);

  if (isPending) {
    return (
      <Box sx={cardSx}>
        <Stack alignItems="center" py={4}>
          <CircularProgress size={32} />
        </Stack>
      </Box>
    );
  }

  if (isError) {
    const message =
      error?.response?.data?.message || "Could not load your profile.";
    return (
      <Box sx={cardSx}>
        <ReusableTypography color="tertiaryBlue">{message}</ReusableTypography>
      </Box>
    );
  }

  const name = profile?.name ?? user?.name ?? "Student";
  const programmeLabel = findLabel(
    STUDENT_PROGRAMME_OPTIONS,
    profile?.programme,
  );
  const departmentLabel = findLabel(DEPARTMENT_OPTIONS, profile?.department);
  const semesterLabel = findLabel(
    STUDENT_SEMESTER_OPTIONS,
    profile?.current_semester,
  );
  const sectionLabel = findLabel(
    STUDENT_SECTION_OPTIONS,
    profile?.section_batch,
  );

  const programBranch =
    [programmeLabel, departmentLabel].filter(Boolean).join(" · ") || null;
  const semesterSection =
    [semesterLabel, sectionLabel].filter(Boolean).join(" · ") || null;
  const mentorLabel = profile?.mentor_name
    ? `${profile.mentor_name} (Faculty)`
    : "Not assigned";

  return (
    <Box sx={cardSx}>
      <Stack spacing={2.5}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          gap={2}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                bgcolor: "var(--palette-primary-blue)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <ReusableTypography fontWeight="semibold" color="white">
                {getInitials(name)}
              </ReusableTypography>
            </Box>
            <Stack spacing={0.25}>
              <ReusableTypography
                fontWeight="semibold"
                color="secondaryDark"
                sx={{ fontSize: "1.0625rem" }}
              >
                {name}
              </ReusableTypography>
              <ReusableTypography variant="caption" color="tertiaryBlue">
                Roll No: {profile?.roll_no ?? "—"} · College:{" "}
                {profile?.college_code ?? "—"}
              </ReusableTypography>
            </Stack>
          </Stack>
          <StatusChip status={profile?.status} />
        </Stack>

        <Divider sx={{ borderColor: "var(--palette-primary-blue-10)" }} />

        <Grid container spacing={1.5}>
          <Grid size={{ xs: 12, md: 4 }}>
            <ProfileTile label="Program & branch" value={programBranch} />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <ProfileTile label="Semester & section" value={semesterSection} />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <ProfileTile label="Class mentor" value={mentorLabel} />
          </Grid>
        </Grid>
      </Stack>
    </Box>
  );
};

export default StudentProfile;
