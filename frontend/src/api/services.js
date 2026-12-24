import { request } from "./client";

export const register = (body) => request("/auth/register", { method: "POST", body });
export const login = (body) => request("/auth/login", { method: "POST", body });
export const getMe = () => request("/auth/me");
export const getHospitals = (params) => request("/hospitals", { params });
export const getSpecialties = () => request("/specialties");
export const getDoctors = (params) => request("/doctors", { params });
export const getSlots = (doctorId) => request(`/doctors/${doctorId}/slots`);
export const bookSlot = (body) => request("/appointments", { method: "POST", body });
export const getAppointments = () => request("/appointments");
export const cancelAppointment = (id, reason) => request(`/appointments/${id}/cancel`, { method: "PATCH", body: { reason } });
export const searchAddress = (q) => request("/geocode/search", { params: { q } });
export const reverseGeocode = (lat, lng) => request("/geocode/reverse", { params: { lat, lng } });
export const sendChat = (message, history) => request("/chat", { method: "POST", body: { message, history } });
export const rescheduleAppointment = (id, slot_id) => request(`/appointments/${id}/reschedule`, { method: "PATCH", body: { slot_id } });
export const getHospital = (id) => request(`/hospitals/${id}`);
export const getDoctor = (id) => request(`/doctors/${id}`);
