import axiosInstance from './axiosInstance';

export async function getEmergencyContacts() {
  const response = await axiosInstance.get('/contacts');
  return response.data.data;
}

export async function createEmergencyContact(payload) {
  const response = await axiosInstance.post('/contacts', payload);
  return response.data.data;
}

export async function updateEmergencyContact(id, payload) {
  const response = await axiosInstance.patch(`/contacts/${id}`, payload);
  return response.data.data;
}

export async function deleteEmergencyContact(id) {
  const response = await axiosInstance.delete(`/contacts/${id}`);
  return response.data.data;
}

export async function markEmergencyContactPrimary(id) {
  const response = await axiosInstance.patch(`/contacts/${id}/primary`);
  return response.data.data;
}

export async function sendEmergencyContactCode(id) {
  const response = await axiosInstance.post(`/contacts/${id}/send-code`);
  return response.data.data;
}

export async function confirmEmergencyContactCode(id, code) {
  const response = await axiosInstance.post(`/contacts/${id}/confirm-code`, { code });
  return response.data.data;
}
