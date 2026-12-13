import { Box, Grid, Stack } from "@mui/material";

import { ReusableTypography } from "@components";

const SummaryCard = ({ label, count, accent }) => (
  <Box
    sx={{
      p: 2,
      borderRadius: "var(--radius-2xl)",
      bgcolor: "var(--color-white)",
      border: "1px solid var(--palette-primary-blue-20)",
    }}
  >
    <Stack spacing={0.5}>
      <ReusableTypography variant="caption" color="tertiaryBlue">
        {label}
      </ReusableTypography>
      <ReusableTypography variant="h4" sx={{ color: accent }}>
        {count ?? 0}
      </ReusableTypography>
    </Stack>
  </Box>
);

const RiskSummaryCards = ({ summary }) => {
  const high = summary?.high ?? summary?.high_risk ?? 0;
  const medium = summary?.medium ?? summary?.medium_risk ?? 0;
  const low = summary?.low ?? summary?.low_risk ?? 0;

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 4 }}>
        <SummaryCard
          label="High risk students"
          count={high}
          accent="var(--color-error)"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <SummaryCard
          label="Medium risk students"
          count={medium}
          accent="var(--color-warning)"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <SummaryCard
          label="Low risk students"
          count={low}
          accent="var(--color-success)"
        />
      </Grid>
    </Grid>
  );
};

export default RiskSummaryCards;