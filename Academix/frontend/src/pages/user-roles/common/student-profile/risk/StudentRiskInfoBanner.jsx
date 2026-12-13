import { Box, Stack } from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import MemoryOutlinedIcon from "@mui/icons-material/MemoryOutlined";

import { ReusableTypography } from "@components";

const Bold = ({ children }) => (
  <Box component="span" sx={{ fontWeight: "var(--font-weight-semibold)" }}>
    {children}
  </Box>
);

const StudentRiskInfoBanner = () => (
  <Box
    sx={{
      display: "flex",
      flexDirection: { xs: "column", sm: "row" },
      alignItems: { xs: "flex-start", sm: "flex-start" },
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
      <MemoryOutlinedIcon sx={{ fontSize: 22 }} />
    </Box>

    <Stack spacing={1.5} sx={{ flex: 1, minWidth: 0 }}>
      <ReusableTypography variant="body" color="secondaryDark" sx={{ lineHeight: 1.6 }}>
        Risk scores are generated automatically by our trained{" "}
        <Bold>Random Forest classifier</Bold> from faculty-entered{" "}
        <Bold>Attendance</Bold>, <Bold>Marks Management</Bold> averages, and{" "}
        <Bold>Assignment</Bold> metrics saved under Academic data. You can view
        results here but cannot change the underlying records.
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
        <ReusableTypography
          variant="caption"
          fontWeight="semibold"
          color="primaryBlue"
        >
          Read-only student view
        </ReusableTypography>
      </Box>
    </Stack>
  </Box>
);

export default StudentRiskInfoBanner;