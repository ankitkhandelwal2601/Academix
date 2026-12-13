import { Box } from "@mui/material";
import { Outlet } from "react-router-dom";

import SideBar from "@/pages/user-roles/common/dashboard/SideBar";

const DashboardLayout = () => {
  return (
    <Box
      sx={{
        display: "flex",
        height: "100vh",
        overflow: "hidden",
        bgcolor: "var(--palette-off-white)",
      }}
    >
      <SideBar />
      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
          minHeight: 0,
          overflowY: "auto",
          px: 2,
          py: 4,
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default DashboardLayout;