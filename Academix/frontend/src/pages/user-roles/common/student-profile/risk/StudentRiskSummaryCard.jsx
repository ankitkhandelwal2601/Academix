import { Box, Grid, Stack } from "@mui/material";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";

import { ReusableButton, ReusableTypography } from "@components";
import { STUDENT_PROGRAMME_OPTIONS } from "@/utils/constants/college-admin/studentProgrammes";

import RiskLevelBadge from "./RiskLevelBadge";
import RiskScoreGauge from "./RiskScoreGauge";
import RiskScoreTierLegend from "./RiskScoreTierLegend";
import {
  buildInferenceLabel,
  buildRiskSummaryNarrative,
  buildStudentIdentityLine,
} from "./studentRiskSummaryText";

const PROGRAMME_LABEL_BY_VALUE = STUDENT_PROGRAMME_OPTIONS.reduce(
  (accumulator, option) => {
    accumulator[option.value] = option.label;
    return accumulator;
  },
  {},
);

const MODEL_BREAKDOWN_SECTION_ID = "risk-model-breakdown";

const StudentRiskSummaryCard = ({ risk, user, onOpenBreakdown }) => {
  const displayName = risk?.name ?? user?.name ?? "Student";
  const identityLine = buildStudentIdentityLine({
    rollNo: risk?.roll_no ?? user?.roll_no,
    programme: user?.programme,
    programmeLabelByValue: PROGRAMME_LABEL_BY_VALUE,
  });
  const narrative = buildRiskSummaryNarrative({
    factors: risk?.factors,
    riskLevel: risk?.risk_level,
  });
  const inferenceLabel = buildInferenceLabel(risk?.scoring_method);
  const gaugeSubtitle =
    risk?.scoring_method === "random_forest_ml"
      ? "Random Forest — P(high risk) × 100"
      : "Heuristic fallback score (0–100%)";

  return (
    <Box
      sx={{
        bgcolor: "var(--color-white)",
        border: "1px solid var(--palette-primary-blue-20)",
        borderRadius: "var(--radius-2xl)",
        overflow: "hidden",
      }}
    >
      <Grid container>
        <Grid
          size={{ xs: 12, md: 7 }}
          sx={{
            p: { xs: 2.5, md: 3 },
          }}
        >
          <Stack spacing={2}>
            <Stack spacing={0.5}>
              <ReusableTypography
                fontWeight="semibold"
                color="secondaryDark"
                sx={{ fontSize: "1.25rem" }}
              >
                {displayName}
              </ReusableTypography>
              {identityLine ? (
                <ReusableTypography variant="caption" color="tertiaryBlue">
                  {identityLine}
                </ReusableTypography>
              ) : null}
            </Stack>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              alignItems={{ xs: "flex-start", sm: "center" }}
              flexWrap="wrap"
            >
              <RiskLevelBadge level={risk?.risk_level} />
              <ReusableTypography variant="caption" color="tertiaryBlue">
                {inferenceLabel}
              </ReusableTypography>
            </Stack>

            <ReusableTypography variant="body" color="secondaryDark" sx={{ lineHeight: 1.65 }}>
              {narrative}
            </ReusableTypography>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              alignItems={{ xs: "stretch", sm: "center" }}
            >
              <ReusableButton
                text="View full model breakdown"
                variant="contained"
                size="small"
                startIcon={<TuneOutlinedIcon />}
                color="var(--color-button-primary)"
                onClick={() => onOpenBreakdown?.()}
                sx={{ alignSelf: { xs: "stretch", sm: "flex-start" }, whiteSpace: "nowrap" }}
              />
              <ReusableTypography variant="caption" color="tertiaryBlue">
                Updated automatically when faculty save academic data, marks, or
                attendance.
              </ReusableTypography>
            </Stack>
          </Stack>
        </Grid>

        <Grid
          size={{ xs: 12, md: 5 }}
          sx={{
            p: { xs: 2.5, md: 3 },
            bgcolor: "var(--palette-primary-blue-5)",
            borderTop: {
              xs: "1px solid var(--palette-primary-blue-20)",
              md: "none",
            },
            borderLeft: {
              xs: "none",
              md: "1px solid var(--palette-primary-blue-20)",
            },
          }}
        >
          <Stack
            spacing={2}
            alignItems="center"
            justifyContent="center"
            sx={{ height: "100%" }}
          >
            <RiskScoreGauge score={risk?.risk_score} size={168} />
            <ReusableTypography
              variant="caption"
              color="tertiaryBlue"
              sx={{ textAlign: "center", maxWidth: 280, lineHeight: 1.5 }}
            >
              Risk score is ML probability of high risk (0–100%), not your
              average marks percentage.
            </ReusableTypography>
            <RiskScoreTierLegend />
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.75,
                px: 1.5,
                py: 0.75,
                borderRadius: "var(--radius-3xl)",
                bgcolor: "var(--color-white)",
                border: "1px solid var(--palette-primary-blue-20)",
                maxWidth: "100%",
              }}
            >
              <AccountTreeOutlinedIcon
                sx={{ fontSize: "1rem", color: "var(--palette-primary-blue)" }}
              />
              <ReusableTypography variant="caption" color="tertiaryBlue" sx={{ textAlign: "center" }}>
                {gaugeSubtitle}
              </ReusableTypography>
            </Box>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};

export { MODEL_BREAKDOWN_SECTION_ID };
export default StudentRiskSummaryCard;