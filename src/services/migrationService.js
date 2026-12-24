import api from "@/services/api";

export const previewMigration = (data) => api.post("/migration/preview", data);
export const startMigration = (data) => api.post("/migration/jobs", data);
export const listMigrations = () => api.get("/migration/jobs");
export const getMigration = (id) => api.get(`/migration/jobs/${id}`);
export const getMigrationRecords = (id) => api.get(`/migration/jobs/${id}/records`);
export const cancelMigration = (id) => api.post(`/migration/jobs/${id}/cancel`);
export const retryMigration = (id) => api.post(`/migration/jobs/${id}/retry`);
export const aiErrorSummary = (id) => api.post(`/migration/jobs/${id}/ai-summary`);
