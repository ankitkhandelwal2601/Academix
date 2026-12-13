import { loginRoleOptions } from "@/utils/constants/user-login/login-form/loginPageConfig";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES = loginRoleOptions.map((option) => option.value);

export const validateLoginForm = (values) => {
    const errors = {};
    const email = values.email?.trim() ?? "";

    if (!email) {
        errors.email = "Email or username is required";
    } else if (email.includes("@") && !EMAIL_REGEX.test(email)) {
        errors.email = "Enter a valid email address";
    }

    const password = values.password ?? "";
    if (!password) {
        errors.password = "Password is required";
    }

    if (!values.role) {
        errors.role = "Please select a role";
    } else if (!VALID_ROLES.includes(values.role)) {
        errors.role = "Please select a valid role";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
};