import { Box, Stack } from "@mui/material";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import { ReusableTypography } from "@components";

const Bold = ({ children }) => (
  <Box component="span" sx={{ fontWeight: "var(--font-weight-semibold)" }}>
    {children}
  </Box>
);

/** Explains how Module 2 finds weak areas and builds the plan. */
const LearningInfoBanner = () => (
  <Box
    sx={{
      display: "flex",
      flexDirection: { xs: "column", sm: "row" },
      alignItems: "flex-start",
      gap: 2,
      p: 2.5,
      borderRadius: "var(--radius-2xl)",
      bgcolor: "var(--palette-primary-blue-30)",
      border: "1px solid var(--palette-primary-blue-20)",
    }}
  >
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 40,
        height: 40,
        flexShrink: 0,
        borderRadius: "var(--radius-xl)",
        bgcolor: "var(--color-white)",
        border: "1px solid var(--palette-primary-blue-20)",
        color: "var(--palette-primary-blue)",
      }}
    >
      <AutoStoriesOutlinedIcon sx={{ fontSize: 22 }} />
    </Box>

    <Stack spacing={1.5} sx={{ flex: 1, minWidth: 0 }}>
      <ReusableTypography variant="body" color="secondaryDark" sx={{ lineHeight: 1.6 }}>
        Weak areas come from your topic-level <Bold>quiz</Bold>,{" "}
        <Bold>assignment</Bold> and <Bold>exam</Bold> scores. A topic is weak
        when its average is <Bold>below 50%</Bold> or{" "}
        <Bold>15+ points under the class average</Bold>. A{" "}
        <Bold>K-Means</Bold> model groups your overall pattern into a learner
        profile, and each weak topic is matched to learning resources and
        practice questions.
      </ReusableTypography>

      <Box
        component="span"
        sx={{
          display: "inline-flex",
          alignItems: "center",
          alignSelf: "flex-start",
          gap: 0.75,
          px: 1.5,
          py: 0.5,
          borderRadius: "var(--radius-3xl)",
          bgcolor: "var(--color-white)",
          border: "1px solid var(--palette-primary-blue-30)",
        }}
      >
        <LockOutlinedIcon
          sx={{ fontSize: "0.875rem", color: "var(--palette-primary-blue)" }}
        />
        <ReusableTypography variant="caption" fontWeight="semibold" color="primaryBlue">
          Read-only student view
        </ReusableTypography>
      </Box>
    </Stack>
  </Box>
);

export default LearningInfoBanner;
