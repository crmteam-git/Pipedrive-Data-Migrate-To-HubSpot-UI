import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Only expire the app session when the server's auth middleware rejects it.
// CRM token failures are reported separately and must not sign the user out.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const authFailure = ["Not authenticated", "Session expired, please log in again", "User no longer exists"]
      .includes(err.response?.data?.message);
    if (err.response?.status === 401 && authFailure && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      window.location.href = "/";
    }
    return Promise.reject(err);
  }
);

export const errorMessage = (err) =>
  err.response?.data?.message || err.message || "Something went wrong";

export default api;
