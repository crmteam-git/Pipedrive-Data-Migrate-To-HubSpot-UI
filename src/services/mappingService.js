import api from "@/services/api";

export const getMapping = () => api.get("/mapping");
export const saveMapping = (objects) => api.put("/mapping", { objects });
export const resetMapping = () => api.post("/mapping/reset");
export const getPipelines = () => api.get("/mapping/pipelines");
export const aiSuggest = (data) => api.post("/mapping/ai-suggest", data);
export const getHubspotObjects = () => api.get("/mapping/hubspot/objects");
export const getHubspotFields = (object) => api.get(`/mapping/hubspot/objects/${encodeURIComponent(object)}/fields`);
export const getPipedriveObjects = () => api.get("/mapping/pipedrive/objects");
export const getPipedriveFields = (object) => api.get(`/mapping/pipedrive/objects/${object}/fields`);
