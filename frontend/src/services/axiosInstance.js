
import axios from "axios";

const normalizedBaseURL = (raw) => {
  const trimmed = (raw ?? "").trim().replace(/\/+$/, "");

  if (!trimmed) return "";

  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  return `https://${trimmed}`;
};

const baseURL = normalizedBaseURL(
  import.meta.env.VITE_API_BASE_URL
);

console.log("API BASE URL:", baseURL);

if (import.meta.env.PROD && !baseURL) {
  console.error("VITE_API_BASE_URL is missing in production!");
}

const axiosInstance = axios.create({
  baseURL,
  timeout: 90000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: false,
});

export default axiosInstance;
