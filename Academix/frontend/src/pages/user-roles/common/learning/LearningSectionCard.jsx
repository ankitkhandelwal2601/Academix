import { Box, Stack } from "@mui/material";

import { ReusableTypography } from "@components";
import { LEARNING_CARD_SX } from "./learningUtils";

/** White bordered card with a title, optional subtitle and optional action. */
const LearningSectionCard = ({
  title,
  subtitle,
  action = null,
  children,
  sx = {},
}) => (
  <Box sx={{ ...LEARNING_CARD_SX, height: "100%", ...sx }}>
    <Stack
      direction="row"
      alignItems="flex-start"
      justifyContent="space-between"
      spacing={2}
      sx={{ mb: 2 }}
    >
      <Stack spacing={0.5}>
        <ReusableTypography
          fontWeight="semibold"
          color="secondaryDark"
          sx={{ fontSize: "1.125rem" }}
        >
          {title}
        </ReusableTypography>
        {subtitle ? (
          <ReusableTypography variant="caption" color="tertiaryBlue">
            {subtitle}
          </ReusableTypography>
        ) : null}
      </Stack>
      {action}
    </Stack>
    {children}
  </Box>
);

export default LearningSectionCard;
