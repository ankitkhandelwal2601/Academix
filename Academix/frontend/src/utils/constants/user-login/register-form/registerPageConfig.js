import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import DomainOutlinedIcon from "@mui/icons-material/DomainOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import InsightsIcon from "@mui/icons-material/Insights";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import RouteIcon from "@mui/icons-material/Route";

/** Field definitions for the register form (role is chosen on the previous step). */
export const registerFieldConfig = [
    {
        name: "fullName",
        label: "Full Name",
        placeholder: "Enter your full name",
        type: "text",
        Icon: PersonOutlineOutlinedIcon,
    },
    {
        name: "email",
        label: "Email",
        placeholder: "Enter your personal email (e.g. Gmail)",
        type: "email",
        Icon: EmailOutlinedIcon,
    },
    {
        name: "rollNo",
        label: "Roll Number",
        placeholder: "Enter your roll / enrolment number",
        type: "text",
        Icon: BadgeOutlinedIcon,
        roles: ["student"],
    },
    {
        name: "collegeCode",
        label: "College Code",
        placeholder: "Enter college code (e.g. COLLEGEA)",
        type: "text",
        Icon: DomainOutlinedIcon,
        roles: ["student", "faculty"],
    },
    {
        name: "password",
        label: "Password",
        placeholder: "Create a password",
        type: "password",
        Icon: LockOutlinedIcon,
    },
    {
        name: "confirmPassword",
        label: "Confirm Password",
        placeholder: "Confirm your password",
        type: "password",
        Icon: LockOutlinedIcon,
    },
];

export const getRegisterFormFields = (selectedRole) =>
    registerFieldConfig.filter(
        (item) => !item.roles || (selectedRole && item.roles.includes(selectedRole)),
    );

export const registerPageFeatures = [
    {
        title: "Smart Insights",
        description: "Understand performance like never before.",
        Icon: InsightsIcon,
    },
    {
        title: "Personalized Paths",
        description: "Custom learning for every student.",
        Icon: RouteIcon,
    },
    {
        title: "Achieve More",
        description: "Reach your full academic potential.",
        Icon: EmojiEventsIcon,
    },
];