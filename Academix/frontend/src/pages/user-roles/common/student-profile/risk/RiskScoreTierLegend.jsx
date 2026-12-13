import { Box, Stack } from "@mui/material";

import { ReusableTypography } from "@components";

const TIERS = [
  {
    range: "0–40%",
    label: "Low",
    color: "var(--color-success)",
    bgcolor: "var(--color-success-subtle)",
  },
  {
    range: "41–70%",
    label: "Med",
    color: "var(--color-warning)",
    bgcolor: "var(--color-warning-subtle)",
  },
  {
    range: "71–100%",
    label: "High",
    color: "var(--color-error)",
    bgcolor: "var(--color-error-subtle)",
  },
];

const RiskScoreTierLegend = () => (
  <Stack direction="row" flexWrap="wrap" justifyContent="center" gap={1}>
    {TIERS.map((tier) => (
      <Box
        key={tier.label}
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 0.5,
          px: 1.25,
          py: 0.5,
          borderRadius: "var(--radius-3xl)",
          bgcolor: tier.bgcolor,
        }}
      >
        <ReusableTypography variant="caption" fontWeight="semibold" sx={{ color: tier.color }}>
          {tier.range}
        </ReusableTypography>
        <ReusableTypography variant="caption" color="secondaryDark">
          {tier.label}
        </ReusableTypography>
      </Box>
    ))}
  </Stack>
);

export default RiskScoreTierLegend;