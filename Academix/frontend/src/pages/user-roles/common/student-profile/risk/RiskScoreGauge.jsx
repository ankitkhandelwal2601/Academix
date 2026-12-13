import { Box, CircularProgress } from "@mui/material";

import { ReusableTypography } from "@components";
import { riskLevelColors, riskLevelFromScore } from "./riskUtils";

const RiskScoreGauge = ({ score = 0, size = 160, subtitle }) => {
  const rawScore = Number(score) || 0;
  const numericScore = Math.min(100, Math.max(0, rawScore));
  const displayScore =
    Number.isInteger(rawScore) || rawScore >= 10
      ? Math.round(numericScore)
      : numericScore.toFixed(1);
  const level = riskLevelFromScore(numericScore);
  const colors = riskLevelColors(level);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 1,
      }}
    >
      <Box sx={{ position: "relative", display: "inline-flex" }}>
        <CircularProgress
          variant="determinate"
          value={100}
          size={size}
          thickness={4}
          sx={{ color: colors.track }}
        />
        <CircularProgress
          variant="determinate"
          value={numericScore}
          size={size}
          thickness={4}
          sx={{
            color: colors.main,
            position: "absolute",
            left: 0,
            "& .MuiCircularProgress-circle": {
              strokeLinecap: "round",
            },
          }}
        />
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: "absolute",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
          }}
        >
          <ReusableTypography
            variant="h1"
            color="secondaryDark"
            sx={{ fontSize: "1.75rem", lineHeight: 1.2 }}
          >
            {displayScore}%
          </ReusableTypography>
          <ReusableTypography variant="caption" color="tertiaryBlue">
            Risk score
          </ReusableTypography>
        </Box>
      </Box>
      {subtitle ? (
        <ReusableTypography variant="body" color="tertiaryBlue">
          {subtitle}
        </ReusableTypography>
      ) : null}
    </Box>
  );
};

export default RiskScoreGauge;