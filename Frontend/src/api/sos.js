import axiosInstance from './axiosInstance';

export async function activateSos({ coordinates, accuracy }) {
  const response = await axiosInstance.post('/sos/activate', { coordinates, accuracy });
  return response.data.data;
}

export async function getActiveSos() {
  const response = await axiosInstance.get('/sos/active');
  return response.data.data;
}

export async function getSosHistory({ skip = 0, limit = 20 } = {}) {
  const response = await axiosInstance.get('/sos/history', { params: { skip, limit } });
  return response.data.data;
}

export async function cancelSos(id) {
  const response = await axiosInstance.patch(`/sos/${id}/cancel`);
  return response.data.data;
}

export async function resolveSos(id) {
  const response = await axiosInstance.patch(`/sos/${id}/resolve`);
  return response.data.data;
}

export async function updateSosLocation(id, { coordinates, accuracy }) {
  const response = await axiosInstance.patch(`/sos/${id}/location`, { coordinates, accuracy });
  return response.data.data;
}

export async function shareSosLocation(id, { coordinates, accuracy }) {
  const response = await axiosInstance.patch(`/sos/${id}/share-location`, { coordinates, accuracy });
  return response.data.data;
}
