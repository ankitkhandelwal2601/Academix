import { Box, Stack } from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Link as RouterLink } from "react-router-dom";

import { ReusableTypography } from "@components";

export const DASHBOARD_CARD_SX = {
  bgcolor: "var(--color-white)",
  border: "1px solid var(--palette-primary-blue-20)",
  borderRadius: "var(--radius-2xl)",
  p: 2.5,
};

export const DashboardWelcomeBanner = ({
  roleLabel,
  title,
  subtitle,
  meta = null,
  action = null,
}) => (
  <Box
    sx={{
      p: { xs: 2.5, sm: 3 },
      borderRadius: "var(--radius-2xl)",
      bgcolor: "var(--palette-primary-blue-10)",
      border: "1px solid var(--palette-primary-blue-20)",
    }}
  >
    <Stack
      direction={{ xs: "column", sm: "row" }}
      alignItems={{ xs: "flex-start", sm: "center" }}
      justifyContent="space-between"
      spacing={2}
    >
      <Stack spacing={0.75}>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
          <Box
            component="span"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              px: 1.25,
              py: 0.35,
              borderRadius: "var(--radius-3xl)",
              bgcolor: "var(--color-white)",
              border: "1px solid var(--palette-primary-blue-20)",
            }}
          >
            <ReusableTypography
              variant="caption"
              fontWeight="semibold"
              color="primaryBlue"
              sx={{ letterSpacing: "0.04em", textTransform: "uppercase" }}
            >
              {roleLabel}
            </ReusableTypography>
          </Box>
          {meta ? (
            <ReusableTypography variant="caption" color="tertiaryBlue">
              {meta}
            </ReusableTypography>
          ) : null}
        </Stack>
        <ReusableTypography variant="h1" color="secondaryDark">
          {title}
        </ReusableTypography>
        <ReusableTypography variant="body" color="tertiaryBlue">
          {subtitle}
        </ReusableTypography>
      </Stack>
      {action}
    </Stack>
  </Box>
);

export const DashboardKpiCard = ({
  label,
  value,
  helper = null,
  icon: Icon,
  accent = "var(--palette-primary-blue)",
  accentBg = "var(--palette-primary-blue-10)",
}) => (
  <Box sx={{ ...DASHBOARD_CARD_SX, p: 2.25, height: "100%" }}>
    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.5}>
      <Stack spacing={0.5} sx={{ minWidth: 0 }}>
        <ReusableTypography variant="caption" color="tertiaryBlue">
          {label}
        </ReusableTypography>
        <ReusableTypography
          fontWeight="semibold"
          sx={{ fontSize: "1.625rem", lineHeight: 1.2, color: accent }}
        >
          {value ?? "—"}
        </ReusableTypography>
        {helper ? (
          <ReusableTypography variant="caption" color="tertiaryBlue">
            {helper}
          </ReusableTypography>
        ) : null}
      </Stack>
      {Icon ? (
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: "var(--radius-xl)",
            bgcolor: accentBg,
            color: accent,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Icon sx={{ fontSize: 20 }} />
        </Box>
      ) : null}
    </Stack>
  </Box>
);

export const DashboardSectionCard = ({
  title,
  subtitle = null,
  linkTo = null,
  linkLabel = "View all",
  children,
  sx = {},
}) => (
  <Box sx={{ ...DASHBOARD_CARD_SX, height: "100%", ...sx }}>
    <Stack
      direction="row"
      alignItems="flex-start"
      justifyContent="space-between"
      spacing={2}
      sx={{ mb: 2 }}
    >
      <Stack spacing={0.35}>
        <ReusableTypography
          fontWeight="semibold"
          color="secondaryDark"
          sx={{ fontSize: "1.0625rem" }}
        >
          {title}
        </ReusableTypography>
        {subtitle ? (
          <ReusableTypography variant="caption" color="tertiaryBlue">
            {subtitle}
          </ReusableTypography>
        ) : null}
      </Stack>
      {linkTo ? (
        <RouterLink
          to={linkTo}
          style={{
            color: "var(--palette-primary-blue)",
            fontSize: "0.8125rem",
            fontWeight: 600,
            textDecoration: "none",
            whiteSpace: "nowrap",
          }}
        >
          {linkLabel} →
        </RouterLink>
      ) : null}
    </Stack>
    {children}
  </Box>
);

export const QuickActionTile = ({ to, icon: Icon, title, description }) => (
  <Box
    component={RouterLink}
    to={to}
    sx={{
      display: "flex",
      alignItems: "center",
      gap: 1.5,
      p: 1.75,
      borderRadius: "var(--radius-xl)",
      border: "1px solid var(--palette-primary-blue-20)",
      bgcolor: "var(--color-white)",
      textDecoration: "none",
      transition: "background-color 0.15s ease, border-color 0.15s ease",
      "&:hover": {
        bgcolor: "var(--palette-primary-blue-5)",
        borderColor: "var(--palette-primary-blue-30)",
      },
    }}
  >
    <Box
      sx={{
        width: 38,
        height: 38,
        borderRadius: "var(--radius-lg)",
        bgcolor: "var(--palette-primary-blue-10)",
        color: "var(--palette-primary-blue)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <Icon sx={{ fontSize: 20 }} />
    </Box>
    <Stack spacing={0.2} sx={{ flex: 1, minWidth: 0 }}>
      <ReusableTypography fontWeight="semibold" color="secondaryDark">
        {title}
      </ReusableTypography>
      <ReusableTypography variant="caption" color="tertiaryBlue">
        {description}
      </ReusableTypography>
    </Stack>
    <ArrowForwardIcon sx={{ fontSize: 18, color: "var(--palette-primary-blue)" }} />
  </Box>
);

export const DistributionBarRow = ({ label, count, total, color }) => {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <Stack spacing={0.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <ReusableTypography variant="caption" color="secondaryDark" fontWeight="medium">
          {label}
        </ReusableTypography>
        <ReusableTypography variant="caption" color="tertiaryBlue">
          {count} ({pct}%)
        </ReusableTypography>
      </Stack>
      <Box
        sx={{
          height: 8,
          borderRadius: "var(--radius-3xl)",
          bgcolor: "var(--palette-primary-blue-10)",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            height: "100%",
            width: `${pct}%`,
            bgcolor: color,
            borderRadius: "var(--radius-3xl)",
          }}
        />
      </Box>
    </Stack>
  );
};
