import axiosInstance from './axiosInstance';

export async function createEmergency({ type, severity, description, coordinates }) {
  const payload = { type, coordinates };
  if (severity) payload.severity = severity;
  if (description && description.trim()) payload.description = description.trim();
  const response = await axiosInstance.post('/emergency', payload);
  return response.data.data;
}

export async function getMyRequests({ skip = 0, limit = 20 } = {}) {
  const response = await axiosInstance.get('/emergency/my-requests', {
    params: { skip, limit },
  });
  return response.data.data;
}

export async function getMyResponses({ skip = 0, limit = 20 } = {}) {
  const response = await axiosInstance.get('/emergency/my-responses', {
    params: { skip, limit },
  });
  return response.data.data;
}

export async function getNearbyEmergencies({ lng, lat, maxDistance = 5000 }) {
  const response = await axiosInstance.get('/emergency/nearby', {
    params: { lng, lat, maxDistance },
  });
  return response.data.data;
}

export async function getEmergencyById(id) {
  const response = await axiosInstance.get(`/emergency/${id}`);
  return response.data.data;
}

export async function acceptEmergency(id) {
  const response = await axiosInstance.patch(`/emergency/${id}/accept`);
  return response.data.data;
}

export async function markResponding(id) {
  const response = await axiosInstance.patch(`/emergency/${id}/responding`);
  return response.data.data;
}

export async function markResolved(id) {
  const response = await axiosInstance.patch(`/emergency/${id}/resolve`);
  return response.data.data;
}

export async function cancelEmergency(id) {
  const response = await axiosInstance.patch(`/emergency/${id}/cancel`);
  return response.data.data;
}
