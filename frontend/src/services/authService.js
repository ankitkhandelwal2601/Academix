import axiosInstance from "@/services/axiosInstance";

const buildRegisterPayload = (payload) => {
  const collegeCode = (payload.collegeCode?.trim() ?? "").toUpperCase();

  const body = {
    fullName: payload.fullName?.trim() ?? "",
    email: payload.email?.trim() ?? "",
    password: payload.password ?? "",
    role: payload.role ?? "",
    collegeCode,
    college_code: collegeCode,
  };

  if (body.role === "student") {
    body.rollNo = payload.rollNo?.trim() ?? "";
  }

  return body;
};

export const registerUser = async (payload) => {
  const response = await axiosInstance.post(
    "/api/auth/register",
    buildRegisterPayload(payload),
  );
  return response;
};

export const loginUser = async (payload) => {
  const response = await axiosInstance.post("/api/auth/login", {
    email: payload.email?.trim() ?? "",
    password: payload.password ?? "",
    role: payload.role ?? "",
  });
  return response;
};

export const getUser = async () => {
  const response = await axiosInstance.get("/api/auth/me");
  return response;
};