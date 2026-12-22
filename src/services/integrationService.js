import api from "@/services/api";

// provider: "hubspot" | "pipedrive"
export const getConnectUrl = (provider) => api.get(`/${provider}/connect`);
export const getStatus = (provider) => api.get(`/${provider}/status`);
export const disconnect = (provider) => api.delete(`/${provider}/disconnect`);
export const confirmTakeover = (provider, pendingId) => api.post(`/${provider}/takeover/confirm`, { pendingId });
export const cancelTakeover = (provider, pendingId) => api.post(`/${provider}/takeover/cancel`, { pendingId });
