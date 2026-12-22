import api from "@/services/api";

// provider: "hubspot" | "pipedrive"
export const getConnectUrl = (provider, params) => api.get(`/${provider}/connect`, { params });
export const getStatus = (provider) => api.get(`/${provider}/status`);
export const disconnect = (provider) => api.delete(`/${provider}/disconnect`);
