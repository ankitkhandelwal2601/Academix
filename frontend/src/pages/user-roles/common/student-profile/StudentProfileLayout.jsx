import { Box } from "@mui/material";
import { Outlet, useLocation } from "react-router-dom";

import { ReusableTypography } from "@components";

const PROFILE_TABS = [
  { id: "profile", label: "Profile", segment: "" },
  { id: "risk", label: "Risk Prediction", segment: "risk-prediction" },
];

const StudentProfileLayout = ({ basePath }) => {
  const location = useLocation();

  const activeTab = PROFILE_TABS.find((tab) => {
    if (tab.segment === "") {
      return (
        location.pathname === basePath ||
        location.pathname === `${basePath}/`
      );
    }
    return location.pathname.endsWith(tab.segment);
  })?.id;

  const isRiskView = activeTab === "risk";

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Box>
        <ReusableTypography variant="h1" color="secondaryDark">
          {isRiskView ? "Risk Prediction" : "Student profile"}
        </ReusableTypography>
        <ReusableTypography variant="body" color="tertiaryBlue">
          {isRiskView
            ? "Module 1 — academic risk score, contributing factors, and AI recommendations."
            : "Your academic profile and enrolment details."}
        </ReusableTypography>
      </Box>

      <Outlet />
    </Box>
  );
};

export default StudentProfileLayout;