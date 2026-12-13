import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { Box, Stack } from "@mui/material";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import {
  ReusableTypography,
  ReusableTextField,
  ReusableDropdown,
  ReusableCheckbox,
  ReusableButton,
} from "@components";
import {
  getRegisterFormFields,
  registerPageFeatures,
} from "@/utils/constants/user-login/register-form/registerPageConfig";
import { validateRegisterForm } from "@/utils/constants/user-login/register-form/registerFormValidation";
import teamworkLearningScene from "../../../../assets/images/Teamwork Dashboard Learning Scene.png";
import { registerUser } from "@/services/authService";
import UserRolesCard from "./UserRolesCard";

const REGISTER_CARD_ZOOM = 0.8;

const initialRegisterFormValues = {
  fullName: "",
  email: "",
  role: "",
  rollNo: "",
  collegeCode: "",
  password: "",
  confirmPassword: "",
}

const RegisterPage = () => {
  const navigate = useNavigate();
  const [showRolePicker, setShowRolePicker] = useState(true);
  const [selectedRoleLabel, setSelectedRoleLabel] = useState("");
  const [formValues, setFormValues] = useState(initialRegisterFormValues);
  const [agree, setAgree] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState({ type: "", text: "" });

  const registerFormFields = getRegisterFormFields(formValues.role);

  const handleRoleSelect = (role) => {
    setFormValues((prev) => ({
      ...prev,
      role: role.value,
    }));
    setSelectedRoleLabel(role.name);
    setFieldErrors({});
    setSubmitMessage({ type: "", text: "" });
    setShowRolePicker(false);
  };

  const handleChangeRole = () => {
    setSubmitMessage({ type: "", text: "" });
    setShowRolePicker(true);
    setFormValues((prev) => ({
      ...prev,
      role: "",
    }));
    setSelectedRoleLabel("");
  };

  const handleFieldChange = (name) => (event) => {
    setFormValues((prev) => ({
      ...prev,
      [name]: event.target.value,
    }));
    setFieldErrors((prev) => {
      if (!prev[name]) {
        return prev;
      }
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleAgreeChange = (event) => {
    setAgree(event.target.checked);
    setFieldErrors((prev) => {
      if (!prev.agree) {
        return prev;
      }
      const next = { ...prev };
      delete next.agree;
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const { isValid, errors } = validateRegisterForm(formValues, agree);
    if (!isValid) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setSubmitMessage({ type: "", text: "" });
    setIsSubmitting(true);
    try {
      const { data } = await registerUser(formValues);
      setSubmitMessage({ type: "success", text: data.message });
      window.setTimeout(() => {
        navigate("/login", {
          state: { registrationMessage: data.message },
        });
      }, 2000);
    } catch (error) {
      const apiMessage = error.response?.data?.message;
      setSubmitMessage({
        type: "error",
        text:
          apiMessage ||
          "Registration failed. Check your details and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        maxHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: { xs: "16px", sm: "24px" },
        boxSizing: "border-box",
        overflow: "auto",
      }}
    >
      <Box
        sx={{
          maxWidth: "100%",
          borderRadius: "var(--radius-3xl)",
          boxShadow: "var(--shadow-lg)",
          zoom: REGISTER_CARD_ZOOM,
          "@supports not (zoom: 1)": {
            zoom: "unset",
            transform: `scale(${REGISTER_CARD_ZOOM})`,
            transformOrigin: "center center",
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "stretch",
            borderRadius: "inherit",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              backgroundColor: "var(--color-white)",
              padding: "40px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Box sx={{ width: "375px", maxWidth: "100%" }}>
              <Stack direction="column" spacing={0.5}>
                <ReusableTypography variant="h1" color="secondaryDark">
                  Academix
                </ReusableTypography>
                <ReusableTypography variant="caption" color="tertiaryBlue">
                  AI-Powered Student Intelligence
                </ReusableTypography>
              </Stack>
              <Box sx={{ marginTop: "28px" }}>
                {showRolePicker ? (
                  <Stack direction="column" spacing={0.5}>
                    <ReusableTypography variant="h1" color="secondaryDark">
                      Select your role
                    </ReusableTypography>
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      Choose how you will use Academix to continue.
                    </ReusableTypography>
                  </Stack>
                ) : (
                  <Stack
                    direction="row"
                    alignItems="flex-start"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Stack direction="column" spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
                      <ReusableTypography variant="h1" color="secondaryDark">
                        Create your account
                      </ReusableTypography>
                      <ReusableTypography variant="caption" color="tertiaryBlue">
                        {`Signing up as ${selectedRoleLabel}.`}
                      </ReusableTypography>
                    </Stack>
                    <ReusableButton
                      text="Change role"
                      variant="outlined"
                      size="small"
                      onClick={handleChangeRole}
                      borderRadius="var(--radius-lg)"
                    />
                  </Stack>
                )}
              </Box>
              {showRolePicker ? (
                <UserRolesCard onRoleSelect={handleRoleSelect} />
              ) : (
                <Box
                  component="form"
                  onSubmit={handleSubmit}
                  noValidate
                  sx={{ width: "100%", marginTop: "28px" }}
                >
                  <Stack direction="column" spacing={2}>
                    {registerFormFields.map((item) => (
                      <Stack direction="column" spacing={1} key={item.name}>
                        <ReusableTypography variant="body" color="secondaryDark">
                          {item.label}
                        </ReusableTypography>
                        {item.type === "select" ? (
                          <ReusableDropdown
                            placeholder={item.placeholder}
                            options={item.options}
                            value={formValues[item.name]}
                            onChange={handleFieldChange(item.name)}
                            icon={item.Icon ? <item.Icon /> : undefined}
                            width="375px"
                            error={Boolean(fieldErrors[item.name])}
                            helperText={fieldErrors[item.name]}
                          />
                        ) : (
                          <ReusableTextField
                            name={item.name}
                            value={formValues[item.name]}
                            onChange={handleFieldChange(item.name)}
                            placeholder={item.placeholder}
                            type={item.type}
                            icon={item.Icon ? <item.Icon /> : undefined}
                            width="375px"
                            error={Boolean(fieldErrors[item.name])}
                            helperText={fieldErrors[item.name]}
                          />
                        )}
                      </Stack>
                    ))}
                    <Stack direction="column" spacing={0.5}>
                      <ReusableCheckbox
                        label="I agree to the Terms of Service and Privacy Policy"
                        labelVariant="body"
                        checkboxSize={18}
                        checked={agree}
                        onChange={handleAgreeChange}
                      />
                      {fieldErrors.agree ? (
                        <ReusableTypography
                          variant="caption"
                          sx={{ color: "error.main" }}
                        >
                          {fieldErrors.agree}
                        </ReusableTypography>
                      ) : null}
                    </Stack>
                  </Stack>
                  {submitMessage.text ? (
                    <Box
                      sx={{
                        marginTop: 2,
                        padding: "12px 14px",
                        borderRadius: "var(--radius-lg)",
                        backgroundColor:
                          submitMessage.type === "success"
                            ? "var(--palette-primary-blue-10)"
                            : "color-mix(in srgb, #d32f2f 12%, transparent)",
                        border: "1px solid",
                        borderColor:
                          submitMessage.type === "success"
                            ? "var(--palette-primary-blue-30)"
                            : "color-mix(in srgb, #d32f2f 35%, transparent)",
                      }}
                    >
                      <ReusableTypography
                        variant="caption"
                        color={
                          submitMessage.type === "success"
                            ? "secondaryDark"
                            : undefined
                        }
                        sx={
                          submitMessage.type === "error"
                            ? { color: "error.main" }
                            : undefined
                        }
                      >
                        {submitMessage.text}
                      </ReusableTypography>
                    </Box>
                  ) : null}
                  <ReusableButton
                    type="submit"
                    text="Create Account"
                    variant="contained"
                    size="large"
                    color="var(--palette-muted-lavender)"
                    startIcon={<PersonAddAltIcon />}
                    fullWidth
                    borderRadius="var(--radius-lg)"
                    loading={isSubmitting}
                    disabled={isSubmitting}
                    sx={{ marginTop: "28px" }}
                  />
                </Box>
              )}
              <Box sx={{ marginTop: "12px", textAlign: "center" }}>
                <ReusableTypography
                  color="placeholder"
                  component="span"
                >
                  Already have an account?
                </ReusableTypography>{" "}
                <ReusableTypography
                  color="primaryBlue"
                  fontWeight="bold"
                  component={RouterLink}
                  to="/login"
                  sx={{
                    textDecoration: "none",
                    cursor: "pointer",
                    "&:hover": { textDecoration: "underline" },
                  }}
                >
                  Sign in
                </ReusableTypography>
              </Box>
            </Box>
          </Box>
          <Box
            sx={{
              backgroundColor: "var(--palette-dusty-rose)",
              padding: "40px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Stack
              direction="column"
              spacing={0}
              sx={{ alignItems: "flex-start" }}
            >
              <ReusableTypography variant="h1" color="secondaryDark">
                Start your journey
              </ReusableTypography>
              <ReusableTypography variant="h1" color="primaryBlue">
                towards academic
              </ReusableTypography>
              <ReusableTypography
                variant="h1"
                sx={{ color: "var(--palette-soft-mauve)" }}
              >
                excellence.
              </ReusableTypography>
            </Stack>
            <Box
              sx={{
                marginTop: "48px",
                width: "100%",
                maxWidth: "350px",
                alignSelf: "center",
              }}
            >
              <Box
                component="img"
                src={teamworkLearningScene}
                alt="Students collaborating around an academic dashboard"
                sx={{ width: "100%", height: "auto", display: "block" }}
              />
            </Box>
            <Box
              sx={{
                marginTop: "28px",
                display: "flex",
                flexDirection: "column",
                gap: 3,
                backgroundColor: "var(--color-background-neutral)",
                padding: "30px",
                borderRadius: "var(--radius-lg)",
              }}
            >
              {registerPageFeatures.map((feature) => (
                <Stack
                  direction="row"
                  spacing={1}
                  key={feature.title}
                  sx={{ alignItems: "center" }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 40,
                      height: 40,
                      flexShrink: 0,
                      borderRadius: "50%",
                      backgroundColor: "var(--palette-soft-mauve)",
                      color: "var(--palette-secondary-dark)",
                    }}
                  >
                    {feature.Icon ? <feature.Icon /> : null}
                  </Box>
                  <Box
                    sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}
                  >
                    <ReusableTypography variant="h1" color="secondaryDark">
                      {feature.title}
                    </ReusableTypography>
                    <ReusableTypography variant="caption" color="primaryBlue">
                      {feature.description}
                    </ReusableTypography>
                  </Box>
                </Stack>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default RegisterPage;