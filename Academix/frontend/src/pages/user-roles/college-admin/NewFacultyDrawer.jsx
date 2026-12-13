import { useState } from "react";
import { Box, Drawer, IconButton, Stack } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";

import ReusableButton from "@/components/ReusableButton";
import ReusableDropdown from "@/components/ReusableDropdown";
import ReusableDatePicker from "@/components/ReusableDatePicker";
import ReusableTextField from "@/components/ReusableTextField";
import ReusableTypography from "@/components/ReusableTypography";
import ResuableMutliSelect from "@/components/ResuableMutliSelect";
import ReusableSwitch from "@/components/ReusableSwitch";
import {
  createCollegeFaculty,
  updateCollegeFaculty,
} from "@/services/facultyService";
import { FACULTY_DEPARTMENT_GROUPS } from "@/utils/constants/college-admin/facultyDepartments";
import { FACULTY_DESIGNATION_OPTIONS } from "@/utils/constants/college-admin/facultyDesignations";
import { FACULTY_CLASSROOM_OPTIONS } from "@/utils/constants/college-admin/facultyClassrooms";
import { FACULTY_SUBJECT_OPTIONS } from "@/utils/constants/college-admin/facultySubjects";
import { STUDENT_SECTION_OPTIONS } from "@/utils/constants/college-admin/studentSections";
import {
  DEFAULT_STUDENT_STATUS,
  STUDENT_STATUS_OPTIONS,
} from "@/utils/constants/college-admin/studentStatuses";

const DRAWER_WIDTH = 620;

const initialForm = {
  name: "",
  email: "",
  phone: "",
  employeeId: "",
  department: "",
  designation: "",
  subjects: [],
  classrooms: [],
  dateOfJoining: "",
  temporaryPassword: "",
  status: DEFAULT_STUDENT_STATUS,
  assignAsClassMentor: false,
  mentoredSection: "",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const mapFacultyRecordToForm = (member) => ({
  name: member?.name ?? "",
  email: member?.email ?? "",
  phone: member?.phone ?? "",
  employeeId: member?.employee_id ?? "",
  department: member?.department ?? "",
  designation: member?.designation ?? "",
  subjects: Array.isArray(member?.subjects) ? member.subjects : [],
  classrooms: Array.isArray(member?.classrooms) ? member.classrooms : [],
  dateOfJoining: member?.date_of_joining ?? "",
  temporaryPassword: "",
  status: member?.status ?? DEFAULT_STUDENT_STATUS,
  assignAsClassMentor: Boolean(member?.is_class_mentor),
  mentoredSection: member?.mentored_section ?? "",
});

const validateForm = (values, { isEdit = false } = {}) => {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();

  if (!name) {
    errors.name = "Name is required.";
  }
  if (!email) {
    errors.email = "Email is required.";
  } else if (!emailPattern.test(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (!values.department?.trim()) {
    errors.department = "Department is required.";
  }
  if (!isEdit && !values.designation?.trim()) {
    errors.designation = "Designation is required.";
  }
  if (
    !isEdit &&
    (!Array.isArray(values.subjects) || values.subjects.length === 0)
  ) {
    errors.subjects = "Select at least one subject.";
  }
  if (values.assignAsClassMentor && !values.mentoredSection?.trim()) {
    errors.mentoredSection = "Select the mentored class or section.";
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

const NewFacultyDrawer = ({
  open,
  onClose,
  collegeId,
  createdBy,
  onSaved,
  mode = "create",
  facultyToEdit = null,
  collegeCode = "",
}) => {
  const isEdit = mode === "edit";
  const lockedCollegeCode = (collegeCode || "").trim().toUpperCase();
  const [formValues, setFormValues] = useState(() =>
    isEdit && facultyToEdit
      ? mapFacultyRecordToForm(facultyToEdit)
      : initialForm,
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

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
        phone: formValues.phone.trim(),
        employeeId: formValues.employeeId.trim(),
        department: formValues.department,
        designation: formValues.designation,
        subjects: formValues.subjects,
        classrooms: formValues.classrooms,
        dateOfJoining: formValues.dateOfJoining,
        status: formValues.status || DEFAULT_STUDENT_STATUS,
        assignAsClassMentor: formValues.assignAsClassMentor,
        mentoredSection: formValues.assignAsClassMentor
          ? formValues.mentoredSection
          : "",
      };

      const data = isEdit
        ? await updateCollegeFaculty({
            facultyId: facultyToEdit.id,
            ...payload,
          })
        : await createCollegeFaculty({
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
          ? "Could not update faculty. Try again."
          : "Could not add faculty. Try again.");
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
              {isEdit ? "Edit Faculty" : "Add New Faculty"}
            </ReusableTypography>
            <ReusableTypography variant="caption" color="tertiaryBlue">
              {isEdit
                ? "Update faculty details for your college."
                : "Create an active faculty account for your college."}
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
                placeholder="e.g. Dr. Jane Smith"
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
                placeholder="faculty@college.edu"
                width="100%"
                error={Boolean(fieldErrors.email)}
                helperText={fieldErrors.email}
              />
            </Stack>
            <Stack
              direction="row"
              spacing={2}
              sx={{ alignItems: "flex-start" }}
            >
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography color="secondaryDark">
                  Phone Number
                </ReusableTypography>
                <ReusableTextField
                  name="phone"
                  value={formValues.phone}
                  onChange={handleFieldChange("phone")}
                  placeholder="e.g. +1234567890"
                  width="100%"
                />
              </Stack>
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography color="secondaryDark" required>
                  Employee ID
                </ReusableTypography>
                <ReusableTextField
                  name="employeeId"
                  value={formValues.employeeId}
                  onChange={handleFieldChange("employeeId")}
                  placeholder="e.g. FAC-1234567890"
                  width="100%"
                />
              </Stack>
            </Stack>
            <Stack
              direction="row"
              spacing={2}
              sx={{ alignItems: "flex-start" }}
            >
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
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
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography color="secondaryDark" required={!isEdit}>
                  Designation
                </ReusableTypography>
                <ReusableDropdown
                  options={FACULTY_DESIGNATION_OPTIONS}
                  value={formValues.designation}
                  onChange={handleFieldChange("designation")}
                  placeholder="Select designation"
                  width="100%"
                  menuHeight={280}
                  error={Boolean(fieldErrors.designation)}
                  helperText={fieldErrors.designation}
                />
              </Stack>
            </Stack>
            <Stack spacing={1}>
              <ReusableTypography color="secondaryDark" required={!isEdit}>
                Subjects taught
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
            <Stack spacing={1}>
              <ReusableTypography color="secondaryDark">
                Classrooms
              </ReusableTypography>
              <ResuableMutliSelect
                name="classrooms"
                options={FACULTY_CLASSROOM_OPTIONS}
                value={formValues.classrooms}
                onChange={handleFieldChange("classrooms")}
                placeholder="Select classrooms"
                width="100%"
                menuHeight={280}
              />
            </Stack>
            <Box
              sx={{
                border: "1px solid var(--palette-primary-blue-20)",
                borderRadius: "var(--radius-lg)",
                p: 2,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 2,
                }}
              >
                <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
                  <ReusableTypography color="secondaryDark">
                    Assign as Class Mentor
                  </ReusableTypography>
                  <ReusableTypography color="tertiaryBlue">
                    Designate primary faculty mentor for a class cohort
                  </ReusableTypography>
                </Stack>
                <ReusableSwitch
                  name="assignAsClassMentor"
                  checked={Boolean(formValues.assignAsClassMentor)}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    setFormValues((prev) => ({
                      ...prev,
                      assignAsClassMentor: checked,
                      ...(!checked ? { mentoredSection: "" } : {}),
                    }));
                    if (!checked) {
                      setFieldErrors((prev) => {
                        if (!prev.mentoredSection) {
                          return prev;
                        }
                        const next = { ...prev };
                        delete next.mentoredSection;
                        return next;
                      });
                    }
                  }}
                />
              </Box>
              {formValues.assignAsClassMentor ? (
                <Stack spacing={1} sx={{ mt: 1.5 }}>
                  <ReusableTypography color="secondaryDark" required>
                    Mentored class / section
                  </ReusableTypography>
                  <ReusableDropdown
                    options={STUDENT_SECTION_OPTIONS}
                    value={formValues.mentoredSection}
                    onChange={handleFieldChange("mentoredSection")}
                    placeholder="Select class or section cohort"
                    width="100%"
                    menuHeight={280}
                    error={Boolean(fieldErrors.mentoredSection)}
                    helperText={fieldErrors.mentoredSection}
                  />
                </Stack>
              ) : null}
            </Box>
            <Stack
              direction="row"
              spacing={2}
              sx={{ alignItems: "flex-start" }}
            >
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
                <ReusableTypography color="secondaryDark" required={!isEdit}>
                  Temporary Password
                </ReusableTypography>
                <ReusableTextField
                  name="temporaryPassword"
                  value={formValues.temporaryPassword}
                  onChange={handleFieldChange("temporaryPassword")}
                  placeholder="Enter temporary password"
                  width="100%"
                />
              </Stack>
            </Stack>
            <Stack
              direction="row"
              spacing={2}
              sx={{ alignItems: "flex-start" }}
            >
              <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography color="secondaryDark">
                  College Code
                </ReusableTypography>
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
                <ReusableTypography color="secondaryDark">
                  Status
                </ReusableTypography>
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
            justifyContent: "flex-end",
          }}
        >
          <ReusableButton
            text="Cancel"
            variant="outlined"
            color="var(--palette-primary-blue)"
            borderColor="var(--palette-primary-blue-30)"
            borderRadius="var(--radius-lg)"
            disabled={isSubmitting}
            onClick={handleClose}
          />
          <ReusableButton
            type="submit"
            text={isEdit ? "Save Changes" : "Add Faculty"}
            variant="contained"
            color="var(--palette-secondary-dark)"
            borderRadius="var(--radius-lg)"
            startIcon={isEdit ? <SaveOutlinedIcon /> : <PersonAddAltIcon />}
            loading={isSubmitting}
            disabled={isSubmitting}
          />
        </Stack>
      </Box>
    </Drawer>
  );
};

export default NewFacultyDrawer;
