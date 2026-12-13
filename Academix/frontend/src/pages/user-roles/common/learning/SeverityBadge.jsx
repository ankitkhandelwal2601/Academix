import { Box } from "@mui/material";

import { ReusableTypography } from "@components";
import { severityStyle } from "./learningUtils";

/** Critical (red) / Moderate (orange) / Mild (yellow) pill. */
const SeverityBadge = ({ severity }) => {
  const style = severityStyle(severity);

  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.75,
        px: 1.5,
        py: 0.5,
        borderRadius: "var(--radius-3xl)",
        bgcolor: style.track,
        border: `1px solid ${style.main}`,
        flexShrink: 0,
      }}
    >
      <Box
        sx={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          bgcolor: style.main,
        }}
      />
      <ReusableTypography
        variant="caption"
        fontWeight="semibold"
        sx={{ color: style.main, letterSpacing: "0.06em" }}
      >
        {style.label}
      </ReusableTypography>
    </Box>
  );
};

export default SeverityBadge;
