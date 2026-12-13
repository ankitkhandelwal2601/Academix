import { Navigate } from "react-router-dom";

import useAuth from "@/hooks/useAuth";
import { getDashboardPathForRole } from "@/utils/constants/user-login/login-form/roleRedirect";

export default function GuestRoute({ children }) {
  const { user, isReady } = useAuth();

  if (!isReady) {
    return children;
  }

  if (user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  return children;
}