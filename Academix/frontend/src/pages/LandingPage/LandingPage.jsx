import { Link as RouterLink } from "react-router-dom";
import { Box, Container, Grid, Stack } from "@mui/material";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";

import { ReusableButton, ReusableTypography } from "@components";
import AppBar from "./AppBar";
import educationAnalyticsDashboard from "../../../assets/images/Isometric Education Analytics Dashboard.png";
import teamworkLearningScene from "../../../assets/images/Teamwork Dashboard Learning Scene.png";

const CORE_MODULES = [
  {
    badge: "Module 1",
    title: "AI Student Risk Prediction",
    description:
      "Identify at-risk students before exams using our Random Forest classifier combined with institutional attendance and performance policy floors.",
    icon: WarningAmberOutlinedIcon,
    highlights: [
      "Low, Medium & High risk tier scoring",
      "Transparent contributing factor breakdown",
      "Actionable intervention recommendations for faculty",
    ],
  },
  {
    badge: "Module 2",
    title: "Personalized Learning Recommendations",
    description:
      "Cluster learner profiles with K-Means analytics to surface weak subjects, prioritized topics, and structured weekly study plans.",
    icon: AutoStoriesOutlinedIcon,
    highlights: [
      "Automated weak-area & severity detection",
      "Custom study timelines tailored to each student",
      "Live progress tracking across assessments",
    ],
  },
];

const ROLE_CARDS = [
  {
    role: "Super Admin",
    icon: SecurityOutlinedIcon,
    description:
      "Onboard institutions, manage active college registration codes, and monitor platform-wide health.",
  },
  {
    role: "College Admin",
    icon: AdminPanelSettingsOutlinedIcon,
    description:
      "Approve faculty and student signups, manage departments, and oversee college-level risk analytics.",
  },
  {
    role: "Faculty",
    icon: PersonOutlinedIcon,
    description:
      "Record marks and attendance, monitor assigned students, and intervene early with AI-backed insights.",
  },
  {
    role: "Student",
    icon: SchoolOutlinedIcon,
    description:
      "View your academic profile, understand risk drivers, and follow your personalized AI learning plan.",
  },
];

const LandingPage = () => {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "var(--color-white)",
      }}
    >
      <AppBar />

      {/* Hero Section */}
      <Box
        sx={{
          bgcolor: "var(--palette-primary-blue-10)",
          borderBottom: "1px solid var(--palette-primary-blue-20)",
          py: { xs: 6, md: 9 },
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={5} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack spacing={2.5}>
                <Box
                  component="span"
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.75,
                    alignSelf: "flex-start",
                    px: 1.5,
                    py: 0.5,
                    borderRadius: "var(--radius-3xl)",
                    bgcolor: "var(--color-white)",
                    border: "1px solid var(--palette-primary-blue-20)",
                  }}
                >
                  <InsightsOutlinedIcon
                    sx={{ fontSize: 16, color: "var(--palette-primary-blue)" }}
                  />
                  <ReusableTypography
                    variant="caption"
                    fontWeight="semibold"
                    color="primaryBlue"
                    sx={{ letterSpacing: "0.04em", textTransform: "uppercase" }}
                  >
                    AI-Powered Academic Intelligence
                  </ReusableTypography>
                </Box>

                <ReusableTypography
                  variant="h1"
                  color="secondaryDark"
                  sx={{
                    fontSize: { xs: "2rem", sm: "2.625rem" },
                    lineHeight: 1.15,
                  }}
                >
                  Predict student risk early. Personalize every learning path.
                </ReusableTypography>

                <ReusableTypography
                  variant="body"
                  color="tertiaryBlue"
                  sx={{ fontSize: "1.0625rem", lineHeight: 1.6 }}
                >
                  Academix brings colleges, faculty, and students together on
                  one intelligent platform—combining machine-learning risk
                  prediction with tailored study plans to improve academic
                  outcomes.
                </ReusableTypography>

                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.5}
                  sx={{ pt: 0.5 }}
                >
                  <ReusableButton
                    component={RouterLink}
                    to="/register"
                    variant="contained"
                    color="var(--palette-primary-blue)"
                    text="Get started"
                    endIcon={<ArrowForwardIcon />}
                  />
                  <ReusableButton
                    component={RouterLink}
                    to="/login"
                    variant="outlined"
                    color="var(--palette-secondary-dark)"
                    borderColor="var(--palette-primary-blue-30)"
                    text="Sign in to your account"
                  />
                </Stack>

                <Stack
                  direction="row"
                  spacing={3}
                  flexWrap="wrap"
                  useFlexGap
                  sx={{ pt: 1 }}
                >
                  {[
                    { value: "4 Roles", label: "Unified workspaces" },
                    { value: "2 AI Engines", label: "Risk & Learning ML" },
                    { value: "Real-Time", label: "Marks & attendance sync" },
                  ].map((stat) => (
                    <Stack key={stat.value} spacing={0.25}>
                      <ReusableTypography
                        fontWeight="semibold"
                        color="secondaryDark"
                        sx={{ fontSize: "1.0625rem" }}
                      >
                        {stat.value}
                      </ReusableTypography>
                      <ReusableTypography variant="caption" color="tertiaryBlue">
                        {stat.label}
                      </ReusableTypography>
                    </Stack>
                  ))}
                </Stack>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: "var(--radius-2xl)",
                  bgcolor: "var(--color-white)",
                  border: "1px solid var(--palette-primary-blue-20)",
                  boxShadow: "0 12px 32px rgba(20, 40, 80, 0.08)",
                }}
              >
                <Box
                  component="img"
                  src={educationAnalyticsDashboard}
                  alt="Academix Education Analytics Dashboard"
                  sx={{
                    width: "100%",
                    height: "auto",
                    display: "block",
                    borderRadius: "var(--radius-xl)",
                  }}
                />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Core AI Modules */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Stack spacing={1} alignItems="center" textAlign="center" sx={{ mb: 5 }}>
          <ReusableTypography
            variant="caption"
            fontWeight="semibold"
            color="primaryBlue"
            sx={{ letterSpacing: "0.06em", textTransform: "uppercase" }}
          >
            Intelligent Modules
          </ReusableTypography>
          <ReusableTypography variant="h1" color="secondaryDark">
            Two AI engines built for student success
          </ReusableTypography>
          <ReusableTypography
            variant="body"
            color="tertiaryBlue"
            sx={{ maxWidth: 640 }}
          >
            From early risk detection to individualized study roadmaps, Academix
            turns everyday marks and attendance data into clear next steps.
          </ReusableTypography>
        </Stack>

        <Grid container spacing={3}>
          {CORE_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Grid key={mod.title} size={{ xs: 12, md: 6 }}>
                <Box
                  sx={{
                    height: "100%",
                    p: 3,
                    borderRadius: "var(--radius-2xl)",
                    bgcolor: "var(--color-white)",
                    border: "1px solid var(--palette-primary-blue-20)",
                  }}
                >
                  <Stack spacing={2}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: "var(--radius-xl)",
                          bgcolor: "var(--palette-primary-blue-10)",
                          color: "var(--palette-primary-blue)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Icon sx={{ fontSize: 22 }} />
                      </Box>
                      <Stack spacing={0.25}>
                        <ReusableTypography
                          variant="caption"
                          fontWeight="semibold"
                          color="primaryBlue"
                        >
                          {mod.badge}
                        </ReusableTypography>
                        <ReusableTypography
                          fontWeight="semibold"
                          color="secondaryDark"
                          sx={{ fontSize: "1.125rem" }}
                        >
                          {mod.title}
                        </ReusableTypography>
                      </Stack>
                    </Stack>

                    <ReusableTypography variant="body" color="tertiaryBlue">
                      {mod.description}
                    </ReusableTypography>

                    <Stack spacing={1} sx={{ pt: 0.5 }}>
                      {mod.highlights.map((item) => (
                        <Stack
                          key={item}
                          direction="row"
                          spacing={1}
                          alignItems="center"
                        >
                          <CheckCircleOutlinedIcon
                            sx={{
                              fontSize: 18,
                              color: "var(--palette-primary-blue)",
                              flexShrink: 0,
                            }}
                          />
                          <ReusableTypography
                            variant="caption"
                            color="secondaryDark"
                          >
                            {item}
                          </ReusableTypography>
                        </Stack>
                      ))}
                    </Stack>
                  </Stack>
                </Box>
              </Grid>
            );
          })}
        </Grid>
      </Container>

      {/* Role Workspaces */}
      <Box
        sx={{
          bgcolor: "var(--palette-primary-blue-5)",
          borderTop: "1px solid var(--palette-primary-blue-20)",
          borderBottom: "1px solid var(--palette-primary-blue-20)",
          py: { xs: 6, md: 8 },
        }}
      >
        <Container maxWidth="lg">
          <Stack
            spacing={1}
            alignItems="center"
            textAlign="center"
            sx={{ mb: 5 }}
          >
            <ReusableTypography
              variant="caption"
              fontWeight="semibold"
              color="primaryBlue"
              sx={{ letterSpacing: "0.06em", textTransform: "uppercase" }}
            >
              Role-Based Access
            </ReusableTypography>
            <ReusableTypography variant="h1" color="secondaryDark">
              Tailored dashboards for every stakeholder
            </ReusableTypography>
          </Stack>

          <Grid container spacing={2.5}>
            {ROLE_CARDS.map((item) => {
              const Icon = item.icon;
              return (
                <Grid key={item.role} size={{ xs: 12, sm: 6, md: 3 }}>
                  <Box
                    sx={{
                      height: "100%",
                      p: 2.5,
                      borderRadius: "var(--radius-2xl)",
                      bgcolor: "var(--color-white)",
                      border: "1px solid var(--palette-primary-blue-20)",
                    }}
                  >
                    <Stack spacing={1.5}>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: "var(--radius-xl)",
                          bgcolor: "var(--palette-primary-blue-10)",
                          color: "var(--palette-primary-blue)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Icon sx={{ fontSize: 20 }} />
                      </Box>
                      <ReusableTypography
                        fontWeight="semibold"
                        color="secondaryDark"
                        sx={{ fontSize: "1.0625rem" }}
                      >
                        {item.role}
                      </ReusableTypography>
                      <ReusableTypography
                        variant="caption"
                        color="tertiaryBlue"
                        sx={{ lineHeight: 1.5 }}
                      >
                        {item.description}
                      </ReusableTypography>
                    </Stack>
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </Container>
      </Box>

      {/* Bottom CTA */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Box
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: "var(--radius-2xl)",
            bgcolor: "var(--palette-primary-blue-10)",
            border: "1px solid var(--palette-primary-blue-20)",
          }}
        >
          <Grid container spacing={4} alignItems="center">
            <Grid size={{ xs: 12, md: 7 }}>
              <Stack spacing={2}>
                <ReusableTypography variant="h1" color="secondaryDark">
                  Ready to transform academic outcomes?
                </ReusableTypography>
                <ReusableTypography variant="body" color="tertiaryBlue">
                  Register with your college code or sign in to access your
                  personalized Academix dashboard.
                </ReusableTypography>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                  <ReusableButton
                    component={RouterLink}
                    to="/register"
                    variant="contained"
                    color="var(--palette-primary-blue)"
                    text="Create an account"
                    endIcon={<ArrowForwardIcon />}
                  />
                  <ReusableButton
                    component={RouterLink}
                    to="/login"
                    variant="outlined"
                    color="var(--palette-secondary-dark)"
                    borderColor="var(--palette-primary-blue-30)"
                    text="Login"
                  />
                </Stack>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Box
                component="img"
                src={teamworkLearningScene}
                alt="Teamwork Dashboard Learning Scene"
                sx={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                  borderRadius: "var(--radius-xl)",
                  border: "1px solid var(--palette-primary-blue-20)",
                }}
              />
            </Grid>
          </Grid>
        </Box>
      </Container>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          mt: "auto",
          py: 2.5,
          borderTop: "1px solid var(--palette-primary-blue-20)",
          bgcolor: "var(--color-white)",
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems="center"
            justifyContent="space-between"
            spacing={1}
          >
            <ReusableTypography
              variant="caption"
              fontWeight="semibold"
              color="secondaryDark"
            >
              Academix — AI Academic Intelligence Platform
            </ReusableTypography>
            <ReusableTypography variant="caption" color="tertiaryBlue">
              Risk Prediction & Personalized Learning Recommendations
            </ReusableTypography>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;
