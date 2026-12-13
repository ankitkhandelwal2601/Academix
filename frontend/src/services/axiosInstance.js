import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL ?? "";

const axiosInstance = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: false,
});

export default axiosInstance;