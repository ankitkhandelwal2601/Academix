export const ROLE_DASHBOARD_PATHS = {
  super_admin: "/super-admin",
  college_admin: "/college-admin",
  faculty: "/faculty",
  student: "/student",
};

export const getDashboardPathForRole = (role) =>
  ROLE_DASHBOARD_PATHS[role] ?? "/login";

export const AUTH_USER_STORAGE_KEY = "academix_user";