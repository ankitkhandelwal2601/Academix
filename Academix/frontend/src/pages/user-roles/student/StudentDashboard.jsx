import { Box } from "@mui/material";
import { ReusableTypography } from "@components";
import DashboardSideBar from "@/pages/user-roles/common/dashboard/SideBar";

const StudentDashboard = () => {
  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "var(--palette-off-white)" }}>
      <DashboardSideBar />
      <Box component="main" sx={{ flex: 1, padding: 4 }}>
        <ReusableTypography variant="h1" color="secondaryDark">
          Student Dashboard
        </ReusableTypography>
        <ReusableTypography variant="body" color="tertiaryBlue">
          Your risk, learning, engagement, and career insights.
        </ReusableTypography>
      </Box>
    </Box>
  );
};

export default StudentDashboard;