import {
  Box,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
} from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import CloseIcon from "@mui/icons-material/Close";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";

import { ReusableButton, ReusableTypography } from "@components";

import RiskLevelBadge from "./RiskLevelBadge";
import { riskLevelColors } from "./riskUtils";
import { buildStudentIdentityLine } from "./studentRiskSummaryText";

const DRAWER_WIDTH = 620;

const THRESHOLD_ROWS = [
  {
    range: "0% – 40%",
    label: "Low risk",
    band: "≤ 40%",
    level: "Low",
    description:
      "Satisfactory attendance and grades; routine monitoring.",
  },
  {
    range: "41% – 70%",
    label: "Medium risk",
    band: "41–70%",
    level: "Medium",
    description:
      "Some academic concern; closer monitoring and study support.",
  },
  {
    range: "71% – 100%",
    label: "High risk",
    band: "≥ 71%",
    level: "High",
    description:
      "Significant risk of academic difficulty; faculty intervention.",
  },
];

const SectionLabel = ({ children }) => (
  <ReusableTypography
    fontWeight="semibold"
    color="secondaryDark"
    sx={{
      fontSize: "0.6875rem",
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      mb: 1.25,
    }}
  >
    {children}
  </ReusableTypography>
);

const FeatureRow = ({ label, value }) => (
  <Stack
    direction="row"
    justifyContent="space-between"
    alignItems="center"
    sx={{
      py: 1.25,
      borderBottom: "1px solid var(--palette-primary-blue-10)",
      gap: 2,
    }}
  >
    <ReusableTypography
      variant="caption"
      color="tertiaryBlue"
      sx={{ fontFamily: "var(--font-sans)", letterSpacing: "0.02em" }}
    >
      {label}
    </ReusableTypography>
    <ReusableTypography fontWeight="semibold" color="secondaryDark">
      {value ?? "—"}
    </ReusableTypography>
  </Stack>
);

const formatMarksTrend = (value) => {
  if (value === undefined || value === null || value === "") {
    return "—";
  }
  const numeric = Number(value);
  if (Number.isNaN(numeric)) {
    return String(value);
  }
  if (numeric > 0) {
    return `+${numeric}`;
  }
  return String(numeric);
};

const buildFeatureVector = (factors = {}) => {
  const attendance = factors.attendance ?? "—";
  return [
    { label: "attendance_rate", value: attendance },
    {
      label: "average_marks",
      value:
        factors.avg_marks !== undefined && factors.avg_marks !== null
          ? Number(factors.avg_marks)
          : "—",
    },
    {
      label: "assignment_delays",
      value: factors.assignment_delays ?? "—",
    },
    { label: "marks_trend", value: formatMarksTrend(factors.marks_trend) },
    { label: "past_failures", value: factors.past_failures ?? "—" },
  ];
};

const StudentRiskModelBreakdownDrawer = ({
  open,
  onClose,
  risk,
  user,
  programmeLabelByValue,
}) => {
  const displayName = risk?.name ?? user?.name ?? "Student";
  const identityLine = buildStudentIdentityLine({
    rollNo: risk?.roll_no ?? user?.roll_no,
    programme: user?.programme,
    programmeLabelByValue,
  });
  const subtitle = [displayName, identityLine].filter(Boolean).join(" · ");
  const levelColors = riskLevelColors(risk?.risk_level);
  const features = buildFeatureVector(risk?.factors);
  const actions = risk?.ai_actions ?? [];
  const formulaLabel =
    risk?.scoring_method === "random_forest_ml"
      ? "P(high risk) × 100, with institutional policy floor"
      : "Heuristic fallback (Module 1)";

  const modelScore = risk?.model_risk_score;
  const showModelNote =
    modelScore != null &&
    risk?.risk_score != null &&
    Number(modelScore) !== Number(risk.risk_score);

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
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
          <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ flex: 1 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                bgcolor: "var(--palette-primary-blue-10)",
                border: "1px solid var(--palette-primary-blue-20)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <ReusableTypography fontWeight="semibold" color="primaryBlue">
                RF
              </ReusableTypography>
            </Box>
            <Stack spacing={0.5} sx={{ minWidth: 0 }}>
              <ReusableTypography variant="h1" color="secondaryDark">
                Model & factor breakdown
              </ReusableTypography>
              <ReusableTypography variant="caption" color="tertiaryBlue">
                {subtitle} · Flask risk API
              </ReusableTypography>
            </Stack>
          </Stack>
          <IconButton
            aria-label="Close drawer"
            onClick={onClose}
            sx={{ color: "var(--palette-primary-blue)" }}
          >
            <CloseIcon />
          </IconButton>
        </Stack>

        <Box
          sx={{
            mt: 2.5,
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            pr: 0.5,
            mr: -0.5,
          }}
        >
          <Stack spacing={2.5} sx={{ pb: 2 }}>
            <Box
              sx={{
                p: 2,
                borderRadius: "var(--radius-2xl)",
                bgcolor: levelColors.track,
                border: `1px solid ${levelColors.main}`,
              }}
            >
              <Stack
                direction="row"
                alignItems="flex-start"
                justifyContent="space-between"
                spacing={2}
              >
                <Stack spacing={1}>
                  <ReusableTypography
                    fontWeight="semibold"
                    sx={{
                      fontSize: "0.6875rem",
                      letterSpacing: "0.08em",
                      color: levelColors.main,
                      textTransform: "uppercase",
                    }}
                  >
                    {risk?.scoring_method === "random_forest_ml"
                      ? "Random Forest prediction"
                      : "Risk prediction"}
                  </ReusableTypography>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    <ReusableTypography
                      fontWeight="semibold"
                      color="secondaryDark"
                      sx={{ fontSize: "1.375rem" }}
                    >
                      {risk?.risk_score ?? "—"}%
                    </ReusableTypography>
                    <RiskLevelBadge level={risk?.risk_level} />
                  </Stack>
                  <ReusableTypography variant="caption" sx={{ color: levelColors.main }}>
                    Formula: {formulaLabel}
                  </ReusableTypography>
                  {showModelNote ? (
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      Model output was {modelScore}% before institutional
                      attendance/marks policy floors were applied.
                    </ReusableTypography>
                  ) : null}
                </Stack>
                <ShieldOutlinedIcon
                  sx={{ fontSize: 40, color: levelColors.main, opacity: 0.85 }}
                />
              </Stack>
            </Box>

            <Box>
              <SectionLabel>Authenticated feature vector (read-only)</SectionLabel>
              <Box
                sx={{
                  px: 2,
                  py: 0.5,
                  borderRadius: "var(--radius-2xl)",
                  border: "1px solid var(--palette-primary-blue-20)",
                  bgcolor: "var(--color-white)",
                }}
              >
                {features.map((row) => (
                  <FeatureRow key={row.label} label={row.label} value={row.value} />
                ))}
              </Box>
            </Box>

            <Box>
              <SectionLabel>Institutional risk thresholds</SectionLabel>
              <Stack spacing={1.25}>
                {THRESHOLD_ROWS.map((row) => {
                  const colors = riskLevelColors(row.level);
                  return (
                    <Box
                      key={row.level}
                      sx={{
                        p: 1.75,
                        borderRadius: "var(--radius-xl)",
                        bgcolor: colors.track,
                        border: `1px solid ${colors.main}`,
                      }}
                    >
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="flex-start"
                        gap={1}
                      >
                        <Stack spacing={0.5} sx={{ flex: 1 }}>
                          <ReusableTypography fontWeight="semibold" sx={{ color: colors.main }}>
                            {row.range} · {row.label}
                          </ReusableTypography>
                          <ReusableTypography variant="caption" color="secondaryDark">
                            {row.description}
                          </ReusableTypography>
                        </Stack>
                        <ReusableTypography variant="caption" fontWeight="semibold" sx={{ color: colors.main }}>
                          {row.band}
                        </ReusableTypography>
                      </Stack>
                    </Box>
                  );
                })}
              </Stack>
            </Box>

            <Box>
              <SectionLabel>Personalized study action plan</SectionLabel>
              <Box
                sx={{
                  borderRadius: "var(--radius-2xl)",
                  border: "1px solid var(--palette-primary-blue-20)",
                  p: 2,
                }}
              >
                {actions.length ? (
                  <List dense disablePadding>
                    {actions.map((action) => (
                      <ListItem
                        key={action}
                        disableGutters
                        sx={{ alignItems: "flex-start", py: 0.5 }}
                      >
                        <ListItemIcon sx={{ minWidth: 36, mt: 0.25 }}>
                          <CheckCircleOutlineOutlinedIcon
                            sx={{
                              fontSize: 20,
                              color: "var(--palette-primary-blue)",
                            }}
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary={action}
                          slotProps={{
                            primary: {
                              sx: {
                                fontSize: "0.875rem",
                                color: "var(--color-text-secondary)",
                              },
                            },
                          }}
                        />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <ReusableTypography variant="body" color="tertiaryBlue">
                    No actions generated yet.
                  </ReusableTypography>
                )}
              </Box>
            </Box>
          </Stack>
        </Box>

        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1.5}
          sx={{
            flexShrink: 0,
            pt: 2,
            pb: 3,
            borderTop: "1px solid var(--palette-primary-blue-20)",
            backgroundColor: "var(--color-white)",
          }}
        >
          <ReusableTypography variant="caption" color="tertiaryBlue">
            Read-only student report
          </ReusableTypography>
          <ReusableButton
            text="Done"
            variant="contained"
            color="var(--color-button-primary)"
            borderRadius="var(--radius-lg)"
            onClick={onClose}
          />
        </Stack>
      </Box>
    </Drawer>
  );
};

export default StudentRiskModelBreakdownDrawer;