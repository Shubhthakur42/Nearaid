import axiosInstance from './axiosInstance';

export async function getAdminStats() {
  const response = await axiosInstance.get('/admin/stats');
  return response.data.data;
}

export async function getAdminUsers(params = {}) {
  const response = await axiosInstance.get('/admin/users', { params });
  return response.data.data;
}

export async function getAdminUserById(id) {
  const response = await axiosInstance.get(`/admin/users/${id}`);
  return response.data.data;
}

export async function reviewResponderApplication(id, status) {
  const response = await axiosInstance.patch(`/admin/users/${id}/responder`, { status });
  return response.data.data;
}

export async function setUserActiveStatus(id, isActive) {
  const response = await axiosInstance.patch(`/admin/users/${id}/status`, { isActive });
  return response.data.data;
}

export async function getAdminEmergencies(params = {}) {
  const response = await axiosInstance.get('/admin/emergencies', { params });
  return response.data.data;
}
