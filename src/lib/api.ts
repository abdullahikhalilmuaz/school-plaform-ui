import axios from "axios";

export const SCHOOL_STORAGE_KEY = "great-achievers:selected-school-id";

const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL ||
    "https://great-achievers-backend.onrender.com/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  // These endpoints do not require a selected school.
  const url = config.url || "";

  const isSchoolIndependentRoute =
    url.startsWith("/auth/") || url.startsWith("/schools/my-schools");

  if (typeof window !== "undefined" && !isSchoolIndependentRoute) {
    const selectedSchoolId = window.localStorage.getItem(SCHOOL_STORAGE_KEY);

    // Preserve an explicitly supplied school ID; otherwise use the saved one.
    if (selectedSchoolId && !config.headers.has("x-school-id")) {
      config.headers.set("x-school-id", selectedSchoolId);
    }
  }

  return config;
});

export default api;
