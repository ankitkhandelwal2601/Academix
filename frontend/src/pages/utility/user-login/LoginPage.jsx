import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { Box, Stack } from "@mui/material";
import LoginIcon from "@mui/icons-material/Login";
import {
  ReusableTypography,
  ReusableTextField,
  ReusableDropdown,
  ReusableButton,
} from "@components";
import {
  loginFormConfig,
  loginPageFeatures,
} from "@/utils/constants/user-login/login-form/loginPageConfig";
import { validateLoginForm } from "@/utils/constants/user-login/login-form/loginFormValidation";
import { loginUser } from "@/services/authService";
import useAuth from "@/hooks/useAuth";
import { getDashboardPathForRole } from "@/utils/constants/user-login/login-form/roleRedirect";
import educationAnalyticsDashboard from "../../../../assets/images/Isometric Education Analytics Dashboard.png";

const REGISTER_CARD_ZOOM = 0.8;

const initialLoginValues = {
  email: "",
  password: "",
  role: "",
};

const LoginPage = () => {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [formValues, setFormValues] = useState(initialLoginValues);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState({ type: "", text: "" });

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

  const handleSubmit = async (event) => {
    event.preventDefault();
    const { isValid, errors } = validateLoginForm(formValues);
    if (!isValid) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setSubmitMessage({ type: "", text: "" });
    setIsSubmitting(true);
    try {
      const { data } = await loginUser(formValues);
      if(!data || typeof data !== "object" || !data.user?.id) {
        throw new Error(
          "Could not reach the Academix API Server",
        );
      }
      const user = data.user;;
      const dashboardPath = getDashboardPathForRole(user.role);

      setUser(user);

      setSubmitMessage({
        type: "success",
        text: data.message || "Login validated successfully.",
      });

      window.setTimeout(() => {
        navigate(dashboardPath, {
          state: { loginMessage: data.message, user },
        });
      }, 600);
    } catch (error) {
      setSubmitMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Login failed. Check your email, password, and role.",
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
              <Stack
                direction="column"
                spacing={0.5}
                sx={{ marginTop: "28px" }}
              >
                <ReusableTypography variant="h1" color="secondaryDark">
                  Welcome back!
                </ReusableTypography>
                <ReusableTypography variant="caption" color="tertiaryBlue">
                  Sign in to continue to your dashboard
                </ReusableTypography>
              </Stack>

              <Box
                component="form"
                onSubmit={handleSubmit}
                noValidate
                sx={{ width: "100%", marginTop: "28px" }}
              >
                <Stack direction="column" spacing={2}>
                  {loginFormConfig.map((item) => (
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
                  text="Sign In"
                  variant="contained"
                  size="large"
                  color="var(--palette-secondary-dark)"
                  startIcon={<LoginIcon />}
                  fullWidth
                  borderRadius="var(--radius-lg)"
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  sx={{ marginTop: "28px" }}
                />
              </Box>
              <Box sx={{ marginTop: "12px", textAlign: "center" }}>
                <ReusableTypography
                  variant="body"
                  color="placeholder"
                  component="span"
                >
                  Don&apos;t have an account?
                </ReusableTypography>{" "}
                <ReusableTypography
                  variant="body"
                  color="primaryBlue"
                  fontWeight="bold"
                  component={RouterLink}
                  to="/register"
                  sx={{
                    textDecoration: "none",
                    cursor: "pointer",
                    "&:hover": { textDecoration: "underline" },
                  }}
                >
                  Sign up
                </ReusableTypography>
              </Box>
            </Box>
          </Box>
          <Box
            sx={{
              backgroundColor: "var(--palette-secondary-dark)",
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
              <ReusableTypography variant="h1" color="primaryBlue">
                Data-driven insights for
              </ReusableTypography>
              <ReusableTypography variant="h1" color="primaryBlue">
                better decisions and
              </ReusableTypography>
              <ReusableTypography
                variant="h1"
                sx={{ color: "var(--palette-soft-mauve)" }}
              >
                brighter futures.
              </ReusableTypography>
            </Stack>
            <Box
              sx={{
                marginTop: "48px",
                width: "100%",
                maxWidth: "300px",
                alignSelf: "center",
              }}
            >
              <Box
                component="img"
                src={educationAnalyticsDashboard}
                alt="Isometric education analytics dashboard with books and graduation cap"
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
              {loginPageFeatures.map((feature) => (
                <Stack
                  direction="row"
                  spacing={2}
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
                      backgroundColor: "var(--palette-primary-blue-30)",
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

export default LoginPage;