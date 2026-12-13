import { Box } from "@mui/material";
import { ReusableTypography } from "@components";
import DashboardSideBar from "@/pages/user-roles/common/dashboard/SideBar";

const SuperAdminDashboard = () => {
  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "var(--palette-off-white)" }}>
      <DashboardSideBar />
      <Box component="main" sx={{ flex: 1, padding: 4 }}>
        <ReusableTypography variant="h1" color="secondaryDark">
          Super Admin Dashboard
        </ReusableTypography>
        <ReusableTypography variant="body" color="tertiaryBlue">
          Platform overview and all colleges.
        </ReusableTypography>
      </Box>
    </Box>
  );
};

export default SuperAdminDashboard;