import api from "./axios.js";

export const taskApi = {
  list: (params) => api.get("/tasks", { params }),
  create: (data) => api.post("/tasks", data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  remove: (id) => api.delete(`/tasks/${id}`),
};

export const noteApi = {
  list: (params) => api.get("/notes", { params }),
  create: (data) => api.post("/notes", data),
  update: (id, data) => api.put(`/notes/${id}`, data),
  remove: (id) => api.delete(`/notes/${id}`),
};

export const habitApi = {
  list: () => api.get("/habits"),
  create: (data) => api.post("/habits", data),
  toggle: (id, date) => api.patch(`/habits/${id}/toggle`, { date }),
  update: (id, data) => api.put(`/habits/${id}`, data),
  remove: (id) => api.delete(`/habits/${id}`),
};

export const expenseApi = {
  list: (params) => api.get("/expenses", { params }),
  summary: (month) => api.get("/expenses/summary", { params: { month } }),
  create: (data) => api.post("/expenses", data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  remove: (id) => api.delete(`/expenses/${id}`),
  exportCsvUrl: "/api/expenses/export.csv",
};

export const vaultApi = {
  list: (params) => api.get("/vault", { params }),
  reveal: (id) => api.get(`/vault/${id}/reveal`),
  generate: (length) => api.get("/vault/generate", { params: { length } }),
  create: (data) => api.post("/vault", data),
  update: (id, data) => api.put(`/vault/${id}`, data),
  remove: (id) => api.delete(`/vault/${id}`),
};

export const journalApi = {
  list: (params) => api.get("/journal", { params }),
  upsert: (date, data) => api.put(`/journal/${date}`, data),
  remove: (date) => api.delete(`/journal/${date}`),
};

export const adminApi = {
  analytics: () => api.get("/admin/analytics"),
  users: (params) => api.get("/admin/users", { params }),
  updateUser: (id, data) => api.patch(`/admin/users/${id}`, data),
  removeUser: (id) => api.delete(`/admin/users/${id}`),
  logs: (params) => api.get("/admin/logs", { params }),
  reports: () => api.get("/admin/reports"),
  settings: () => api.get("/admin/settings"),
  updateSettings: (settings) => api.put("/admin/settings", { settings }),
};
