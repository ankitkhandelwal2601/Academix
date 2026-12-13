import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import PendingActionsOutlinedIcon from "@mui/icons-material/PendingActionsOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import GradeOutlinedIcon from "@mui/icons-material/GradeOutlined";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";

export const SUPER_ADMIN_DASHBOARD_NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: HomeOutlinedIcon, path: "/super-admin" },
  { id: "colleges", label: "Colleges", icon: SchoolOutlinedIcon, path: "/super-admin/colleges" },
  { id: "settings", label: "Settings", icon: SettingsOutlinedIcon, path: "/super-admin/settings" },
];

export const COLLEGE_ADMIN_DASHBOARD_NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: HomeOutlinedIcon, path: "/college-admin" },
  {
    id: "pending-requests",
    label: "Pending requests",
    icon: PendingActionsOutlinedIcon,
    path: "/college-admin/pending-requests",
  },
  {
    id: "faculty",
    label: "Faculty",
    icon: PersonOutlinedIcon,
    path: "/college-admin/faculty",
  },
  { id: "students", label: "Students", icon: SchoolOutlinedIcon, path: "/college-admin/students" },
  {
    id: "risk-prediction",
    label: "Risk Prediction",
    icon: WarningAmberOutlinedIcon,
    path: "/college-admin/risk-prediction",
  },
  {
    id: "learning",
    label: "Learning Plan",
    icon: AutoStoriesOutlinedIcon,
    path: "/college-admin/learning",
  },
  { id: "settings", label: "Settings", icon: SettingsOutlinedIcon, path: "/college-admin/settings" },
];

export const FACULTY_DASHBOARD_NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: HomeOutlinedIcon, path: "/faculty" },
  {
    id: "pending-requests",
    label: "Pending requests",
    icon: PendingActionsOutlinedIcon,
    path: "/faculty/pending-requests",
  },
  { id: "students", label: "Students", icon: SchoolOutlinedIcon, path: "/faculty/students" },
  {
    id: "marks",
    label: "Marks",
    icon: GradeOutlinedIcon,
    path: "/faculty/marks",
  },
  {
    id: "academic-data",
    label: "Academic data",
    icon: BarChartOutlinedIcon,
    path: "/faculty/academic-data",
  },
  {
    id: "risk-prediction",
    label: "Risk Prediction",
    icon: WarningAmberOutlinedIcon,
    path: "/faculty/risk-prediction",
  },
  {
    id: "learning",
    label: "Learning Plan",
    icon: AutoStoriesOutlinedIcon,
    path: "/faculty/learning",
  },
  { id: "settings", label: "Settings", icon: SettingsOutlinedIcon, path: "/faculty/settings" },
];

export const STUDENT_DASHBOARD_NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: HomeOutlinedIcon, path: "/student" },
  {
    id: "profile",
    label: "Profile",
    icon: AccountCircleOutlinedIcon,
    path: "/student/profile",
  },
  {
    id: "risk-prediction",
    label: "Risk Prediction",
    icon: WarningAmberOutlinedIcon,
    path: "/student/profile/risk-prediction",
  },
  {
    id: "learning",
    label: "Learning Plan",
    icon: AutoStoriesOutlinedIcon,
    path: "/student/learning",
  },
  { id: "settings", label: "Settings", icon: SettingsOutlinedIcon, path: "/student/settings" },
];

export const ROLE_NAV_ITEMS = {
  super_admin: SUPER_ADMIN_DASHBOARD_NAV_ITEMS,
  college_admin: COLLEGE_ADMIN_DASHBOARD_NAV_ITEMS,
  faculty: FACULTY_DASHBOARD_NAV_ITEMS,
  student: STUDENT_DASHBOARD_NAV_ITEMS,
};

export const getNavItemsForRole = (role) =>
  ROLE_NAV_ITEMS[role] ?? STUDENT_DASHBOARD_NAV_ITEMS;

export const getActiveNavId = (pathname, navItems) => {
  if (!navItems?.length) {
    return "overview";
  }

  const exact = navItems.find((item) => item.path === pathname);
  if (exact) {
    return exact.id;
  }

  const prefixMatch = navItems
    .filter((item) => item.path && item.path !== "/")
    .sort((a, b) => b.path.length - a.path.length)
    .find(
      (item) =>
        pathname.startsWith(`${item.path}/`) || pathname === item.path,
    );

  return prefixMatch?.id ?? navItems[0].id;
};