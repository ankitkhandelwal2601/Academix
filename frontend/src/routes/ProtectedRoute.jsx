import { Box, CircularProgress } from "@mui/material";
import { Navigate, useLocation } from "react-router-dom";

import useAuth from "@/hooks/useAuth";
import { getDashboardPathForRole } from "@/utils/constants/user-login/login-form/roleRedirect";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, isReady } = useAuth();
  const location = useLocation();

  if (!isReady) {
    return (
      <Box
        sx={{
          minHeight: "40vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress size={32} />
      </Box>
    );
  }

  if (!user) {
    return (
      <Navigate to="/login" replace state={{ from: location.pathname }} />
    );
  }

  if (allowedRoles?.length && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  return children;
}