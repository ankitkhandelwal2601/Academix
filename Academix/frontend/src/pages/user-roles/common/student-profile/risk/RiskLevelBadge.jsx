import { Box } from "@mui/material";

import { ReusableTypography } from "@components";
import { riskLevelColors } from "./riskUtils";

const RiskLevelBadge = ({ level }) => {
  const colors = riskLevelColors(level);

  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.75,
        px: 2,
        py: 0.75,
        borderRadius: "var(--radius-3xl)",
        bgcolor: colors.track,
        border: `1px solid ${colors.main}`,
      }}
    >
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          bgcolor: colors.main,
          flexShrink: 0,
        }}
      />
      <ReusableTypography
        fontWeight="semibold"
        sx={{ color: colors.main, letterSpacing: "0.06em" }}
      >
        {colors.label}
      </ReusableTypography>
    </Box>
  );
};

export default RiskLevelBadge;