import { useMemo, useState } from "react";
import { Box, Drawer, IconButton, Stack } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";

import ReusableButton from "@/components/ReusableButton";
import ReusableDropdown from "@/components/ReusableDropdown";
import ReusableDatePicker from "@/components/ReusableDatePicker";
import ReusableTextField from "@/components/ReusableTextField";
import ResuableMutliSelect from "@/components/ResuableMutliSelect";
import ReusableTypography from "@/components/ReusableTypography";
import {
  createCollegeStudent,
  updateCollegeStudent,
} from "@/services/studentService";
import { FACULTY_DEPARTMENT_GROUPS } from "@/utils/constants/college-admin/facultyDepartments";
import { FACULTY_SUBJECT_OPTIONS } from "@/utils/constants/college-admin/facultySubjects";
import { STUDENT_PROGRAMME_OPTIONS } from "@/utils/constants/college-admin/studentProgrammes";
import {
  getStudentSectionsForProgramme,
  sectionMatchesProgramme,
} from "@/utils/constants/college-admin/studentSections";
import {
  DEFAULT_STUDENT_STATUS,
  STUDENT_STATUS_OPTIONS,
} from "@/utils/constants/college-admin/studentStatuses";
import { STUDENT_SEMESTER_OPTIONS } from "@/utils/constants/college-admin/studentSemesters";

const DRAWER_WIDTH = 620;

const initialForm = {
  name: "",
  email: "",
  rollNo: "",
  phone: "",
  department: "",
  programme: "",
  currentSemester: "",
  sectionBatch: "",
  subjects: [],
  mentorId: "",
  dateOfJoining: "",
  temporaryPassword: "",
  status: DEFAULT_STUDENT_STATUS,
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const mapStudentRecordToForm = (member) => ({
  name: member?.name ?? "",
  email: member?.email ?? "",
  rollNo: member?.roll_no ?? "",
  phone: member?.phone ?? "",
  department: member?.department ?? "",
  programme: member?.programme ?? "",
  currentSemester: member?.current_semester ?? "",
  sectionBatch: member?.section_batch ?? "",
  subjects: Array.isArray(member?.subjects) ? member.subjects : [],
  mentorId: member?.mentor_id != null ? String(member.mentor_id) : "",
  dateOfJoining: member?.date_of_joining ?? "",
  temporaryPassword: "",
  status: member?.status ?? DEFAULT_STUDENT_STATUS,
});

const validateForm = (values, { isEdit = false } = {}) => {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const rollNo = values.rollNo.trim();

  if (!name) {
    errors.name = "Name is required.";
  }
  if (!email) {
    errors.email = "Email is required.";
  } else if (!emailPattern.test(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (!rollNo) {
    errors.rollNo = "Roll number is required.";
  }
  if (!values.department?.trim()) {
    errors.department = "Department is required.";
  }
  if (!values.programme?.trim()) {
    errors.programme = "Programme is required.";
  }
  if (!values.currentSemester?.trim()) {
    errors.currentSemester = "Current semester or year is required.";
  }
  if (!values.sectionBatch?.trim()) {
    errors.sectionBatch = "Section or batch is required.";
  } else if (!sectionMatchesProgramme(values.sectionBatch, values.programme)) {
    errors.sectionBatch = "Section must match the selected programme.";
  }
  if (!Array.isArray(values.subjects) || values.subjects.length === 0) {
    errors.subjects = "Select at least one subject.";
  }
  if (!isEdit && !values.temporaryPassword?.trim()) {
    errors.temporaryPassword = "Temporary password is required.";
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

const NewStudentDrawer = ({
  open,
  onClose,
  collegeId,
  createdBy,
  onSaved,
  mode = "create",
  studentToEdit = null,
  facultyMentorOptions = [],
  collegeCode = "",
  defaultMentorId = "",
}) => {
  const isEdit = mode === "edit";
  const [formValues, setFormValues] = useState(() => {
    if (isEdit && studentToEdit) {
      return mapStudentRecordToForm(studentToEdit);
    }
    if (defaultMentorId) {
      return { ...initialForm, mentorId: String(defaultMentorId) };
    }
    return initialForm;
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const lockedCollegeCode = (collegeCode || "").trim().toUpperCase();

  const sectionOptions = useMemo(
    () => getStudentSectionsForProgramme(formValues.programme),
    [formValues.programme],
  );

  const handleProgrammeChange = (event) => {
    const programme = event.target.value;
    setFormValues((prev) => {
      const next = { ...prev, programme };
      if (
        prev.sectionBatch &&
        !sectionMatchesProgramme(prev.sectionBatch, programme)
      ) {
        next.sectionBatch = "";
      }
      return next;
    });
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.programme;
      delete next.sectionBatch;
      return next;
    });
  };

  const sectionHelperText =
    fieldErrors.sectionBatch ??
    (!formValues.programme
      ? "Select a programme first."
      : sectionOptions.length === 0
        ? "No sections are configured for this programme."
        : undefined);

  const handleFieldChange = (name) => (event) => {
    setFormValues((prev) => ({ ...prev, [name]: event.target.value }));
    setFieldErrors((prev) => {
      if (!prev[name]) {
        return prev;
      }
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const { isValid, errors } = validateForm(formValues, { isEdit });
    if (!isValid) {
      setFieldErrors(errors);
      return;
    }

    if (!collegeId) {
      setFieldErrors({
        email: "No college is linked to this account.",
      });
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const payload = {
        collegeId,
        name: formValues.name.trim(),
        email: formValues.email.trim(),
        rollNo: formValues.rollNo.trim(),
        phone: formValues.phone.trim(),
        department: formValues.department,
        programme: formValues.programme,
        currentSemester: formValues.currentSemester,
        sectionBatch: formValues.sectionBatch,
        subjects: formValues.subjects,
        mentorId: formValues.mentorId,
        dateOfJoining: formValues.dateOfJoining,
        status: formValues.status || DEFAULT_STUDENT_STATUS,
      };

      const data = isEdit
        ? await updateCollegeStudent({
            studentId: studentToEdit.id,
            ...payload,
          })
        : await createCollegeStudent({
            ...payload,
            createdBy,
            temporaryPassword: formValues.temporaryPassword.trim(),
          });

      setFormValues(initialForm);
      await onSaved?.(data, { isEdit });
      onClose();
    } catch (error) {
      const message =
        error.response?.data?.message ||
        (isEdit
          ? "Could not update student. Try again."
          : "Could not add student. Try again.");
      setFieldErrors({ email: message });
    } finally {
      setIsSubmitting(false);
    }
  };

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
              {isEdit ? "Edit Student" : "Add New Student"}
            </ReusableTypography>
            <ReusableTypography variant="caption" color="tertiaryBlue">
              {isEdit
                ? "Update student details for your college."
                : "Create an active student account for your college."}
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
            <Stack spacing={1}>
              <ReusableTypography color="secondaryDark" required>
                Full name
              </ReusableTypography>
              <ReusableTextField
                name="name"
                value={formValues.name}
                onChange={handleFieldChange("name")}
                placeholder="e.g. Alex Johnson"
                width="100%"
                error={Boolean(fieldErrors.name)}
                helperText={fieldErrors.name}
              />
            </Stack>
            <Stack spacing={1}>
              <ReusableTypography color="secondaryDark" required>
                Email
              </ReusableTypography>
              <ReusableTextField
                name="email"
                type="email"
                value={formValues.email}
                onChange={handleFieldChange("email")}
                placeholder="student@college.edu"
                width="100%"
                error={Boolean(fieldErrors.email)}
                helperText={fieldErrors.email}
              />
            </Stack>
            <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography color="secondaryDark" required>
                  Roll number
                </ReusableTypography>
                <ReusableTextField
                  name="rollNo"
                  value={formValues.rollNo}
                  onChange={handleFieldChange("rollNo")}
                  placeholder="e.g. CSE-2024-001"
                  width="100%"
                  error={Boolean(fieldErrors.rollNo)}
                  helperText={fieldErrors.rollNo}
                />
              </Stack>
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography color="secondaryDark">
                  Phone number
                </ReusableTypography>
                <ReusableTextField
                  name="phone"
                  value={formValues.phone}
                  onChange={handleFieldChange("phone")}
                  placeholder="e.g. +1234567890"
                  width="100%"
                />
              </Stack>
            </Stack>
            <Stack spacing={1}>
              <ReusableTypography color="secondaryDark" required>
                Department
              </ReusableTypography>
              <ReusableDropdown
                groups={FACULTY_DEPARTMENT_GROUPS}
                value={formValues.department}
                onChange={handleFieldChange("department")}
                placeholder="Select department"
                width="100%"
                menuHeight={280}
                error={Boolean(fieldErrors.department)}
                helperText={fieldErrors.department}
              />
            </Stack>
            <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography color="secondaryDark" required>
                  Programme
                </ReusableTypography>
                <ReusableDropdown
                  options={STUDENT_PROGRAMME_OPTIONS}
                  value={formValues.programme}
                  onChange={handleProgrammeChange}
                  placeholder="Select programme"
                  width="100%"
                  menuHeight={280}
                  error={Boolean(fieldErrors.programme)}
                  helperText={fieldErrors.programme}
                />
              </Stack>
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography color="secondaryDark" required>
                  Current semester / year
                </ReusableTypography>
                <ReusableDropdown
                  options={STUDENT_SEMESTER_OPTIONS}
                  value={formValues.currentSemester}
                  onChange={handleFieldChange("currentSemester")}
                  placeholder="Select semester or year"
                  width="100%"
                  menuHeight={280}
                  error={Boolean(fieldErrors.currentSemester)}
                  helperText={fieldErrors.currentSemester}
                />
              </Stack>
            </Stack>
            <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography color="secondaryDark" required>
                  Section / batch
                </ReusableTypography>
                <ReusableDropdown
                  options={sectionOptions}
                  value={formValues.sectionBatch}
                  onChange={handleFieldChange("sectionBatch")}
                  placeholder={
                    formValues.programme
                      ? "Select section for this programme"
                      : "Select programme first"
                  }
                  width="100%"
                  menuHeight={280}
                  disabled={!formValues.programme || sectionOptions.length === 0}
                  error={Boolean(fieldErrors.sectionBatch)}
                  helperText={sectionHelperText}
                />
              </Stack>
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography color="secondaryDark">
                  Mentor (faculty)
                </ReusableTypography>
                <ReusableDropdown
                  options={facultyMentorOptions}
                  value={formValues.mentorId}
                  onChange={handleFieldChange("mentorId")}
                  placeholder="Select mentor (optional)"
                  width="100%"
                  menuHeight={280}
                />
              </Stack>
            </Stack>
            <Stack spacing={1}>
              <ReusableTypography color="secondaryDark" required>
                Subjects enrolled
              </ReusableTypography>
              <ResuableMutliSelect
                name="subjects"
                options={FACULTY_SUBJECT_OPTIONS}
                value={formValues.subjects}
                onChange={handleFieldChange("subjects")}
                placeholder="Select subjects"
                width="100%"
                menuHeight={280}
                error={Boolean(fieldErrors.subjects)}
                helperText={fieldErrors.subjects}
              />
            </Stack>
            <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography color="secondaryDark">
                  Date of joining
                </ReusableTypography>
                <ReusableDatePicker
                  name="dateOfJoining"
                  value={formValues.dateOfJoining}
                  onChange={handleFieldChange("dateOfJoining")}
                  placeholder="Select date of joining"
                  width="100%"
                  maxDate={new Date().toISOString().slice(0, 10)}
                />
              </Stack>
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography
                  color="secondaryDark"
                  required={!isEdit}
                >
                  Temporary password
                </ReusableTypography>
                <ReusableTextField
                  name="temporaryPassword"
                  type="password"
                  value={formValues.temporaryPassword}
                  onChange={handleFieldChange("temporaryPassword")}
                  placeholder="Enter temporary password"
                  width="100%"
                  error={Boolean(fieldErrors.temporaryPassword)}
                  helperText={fieldErrors.temporaryPassword}
                />
              </Stack>
            </Stack>
            <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography color="secondaryDark">College Code</ReusableTypography>
                <ReusableTextField
                  name="collegeCode"
                  value={lockedCollegeCode}
                  placeholder="College code"
                  width="100%"
                  slotProps={{
                    input: {
                      readOnly: true,
                    },
                  }}
                  sx={{
                    "& .MuiInputBase-input": {
                      color: "var(--color-text-secondary)",
                      WebkitTextFillColor: "var(--color-text-secondary)",
                      cursor: "default",
                    },
                  }}
                />
              </Stack>
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography color="secondaryDark">Status</ReusableTypography>
                <ReusableDropdown
                  options={STUDENT_STATUS_OPTIONS}
                  value={formValues.status}
                  onChange={handleFieldChange("status")}
                  placeholder="Select status"
                  width="100%"
                  menuHeight={240}
                />
              </Stack>
            </Stack>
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
          }}
        >
          <ReusableButton
            text="Cancel"
            variant="outlined"
            color="var(--palette-primary-blue)"
            borderColor="var(--palette-primary-blue-30)"
            borderRadius="var(--radius-lg)"
            fullWidth
            disabled={isSubmitting}
            onClick={handleClose}
          />
          <ReusableButton
            type="submit"
            text={isEdit ? "Save Changes" : "Add Student"}
            variant="contained"
            color="var(--palette-secondary-dark)"
            borderRadius="var(--radius-lg)"
            startIcon={isEdit ? <SaveOutlinedIcon /> : <PersonAddAltIcon />}
            fullWidth
            loading={isSubmitting}
            disabled={isSubmitting}
          />
        </Stack>
      </Box>
    </Drawer>
  );
};

export default NewStudentDrawer;