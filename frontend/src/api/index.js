import api from "./axios";

// ── Auth ──────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data)     => api.post("/auth/register", data),
  login:    (data)     => api.post("/auth/login", data),
  getMe:    ()         => api.get("/auth/me"),
  updateMe: (data)     => api.patch("/auth/me", data),
  changePassword: (d)  => api.patch("/auth/me/password", d),
};

// ── Scans ─────────────────────────────────────────────────────────────
export const scanAPI = {
  // Single image (front view)
  create: (formData) => api.post("/scans", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60000,
  }),
  // Dual image (front + side view)
  createDual: (formData) => api.post("/scans/dual", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 90000,
  }),
  getAll:   (params) => api.get("/scans", { params }),
  getById:  (id)     => api.get(`/scans/${id}`),
  getStats: ()       => api.get("/scans/stats"),
  delete:   (id)     => api.delete(`/scans/${id}`),
};

// ── Doctors ───────────────────────────────────────────────────────────
export const doctorAPI = {
  getAll:  (params)    => api.get("/doctors", { params }),
  getById: (id)        => api.get(`/doctors/${id}`),
};

// ── Appointments ──────────────────────────────────────────────────────
export const appointmentAPI = {
  book:    (data)      => api.post("/appointments", data),
  getAll:  ()          => api.get("/appointments"),
  cancel:  (id)        => api.patch(`/appointments/${id}/cancel`),
};
