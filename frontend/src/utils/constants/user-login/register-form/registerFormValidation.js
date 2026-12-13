const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export const validateRegisterForm = (values, agree) => {
    const errors = {};
    if (!values.fullName?.trim()) {
        errors.fullName = "Full Name is required";
    }
    const email = values.email?.trim() ?? "";
    if (!email) {
        errors.email = "Email is required";
    } else if (!EMAIL_REGEX.test(email)) {
        errors.email = "Enter a valid email address";
    }
    if (!values.role) {
        errors.role = "Please select a role";
    }

    if (values.role === "student") {
        if (!values.rollNo?.trim()) {
            errors.rollNo = "Roll number is required";
        }
    }

    if (values.role === "student" || values.role === "faculty") {
        if (!values.collegeCode?.trim()) {
            errors.collegeCode = "College code is required";
        }
    }

    const password = values.password ?? "";
    if (!password) {
        errors.password = "Password is required";
    } else if (password.length < MIN_PASSWORD_LENGTH) {
        errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    const confirmPassword = values.confirmPassword ?? "";
    if (!confirmPassword) {
        errors.confirmPassword = "Please confirm your password";
    } else if (confirmPassword !== password) {
        errors.confirmPassword = "Passwords do not match";
    }
    if (!agree) {
        errors.agree = "You must agree to the Privacy Policy and Terms of Service";
    }
    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
};