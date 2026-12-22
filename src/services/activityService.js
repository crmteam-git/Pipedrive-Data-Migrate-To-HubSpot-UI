import api from "@/services/api";

export const getActivityLogs = (params) => api.get("/activity/logs", { params });
export const getConnections = () => api.get("/activity/connections");
