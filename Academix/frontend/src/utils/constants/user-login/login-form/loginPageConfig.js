import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import EmergencyIcon from "@mui/icons-material/Emergency";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import AutoGraphIcon from "@mui/icons-material/AutoGraph";
import SchoolIcon from "@mui/icons-material/School";

export const loginRoleOptions = [
    { label: "Super Admin", value: "super_admin" },
    { label: "College Admin", value: "college_admin" },
    { label: "Faculty", value: "faculty" },
    { label: "Student", value: "student" },
];

export const loginFormConfig = [
    {
        name: "email",
        label: "Email or Username",
        placeholder: "Enter your email or username",
        type: "text",
        Icon: PersonOutlineOutlinedIcon,
    },
    {
        name: "password",
        label: "Password",
        placeholder: "Enter your password",
        type: "password",
        Icon: LockOutlinedIcon,
    },
    {
        name: "role",
        label: "Role",
        placeholder: "Select your role",
        type: "select",
        Icon: GroupsOutlinedIcon,
        options: loginRoleOptions,
    },
];

export const loginPageFeatures = [
    {
        title: "AI-Powered Analytics",
        description: "Smart insights for every student.",
        Icon: AutoGraphIcon,
    },
    {
        title: "Early Risk Detection",
        description: "Identify at-risk students before it's too late.",
        Icon: EmergencyIcon,
    },
    {
        title: "Personalized Learning",
        description: "Tailored recommendations for success.",
        Icon: SchoolIcon,
    },
];