import axiosInstance from './axiosInstance';

export async function registerUser({ name, email, password, phone }) {
  const payload = { name, email, password };
  if (phone && phone.trim()) {
    payload.phone = phone.trim();
  }
  const response = await axiosInstance.post('/auth/register', payload);
  return response.data.data;
}

export async function loginUser({ email, password }) {
  const response = await axiosInstance.post('/auth/login', { email, password });
  return response.data.data;
}

export async function logoutUser() {
  const response = await axiosInstance.post('/auth/logout');
  return response.data.data;
}

export async function refreshToken() {
  const response = await axiosInstance.post('/auth/refresh-token');
  return response.data.data;
}

export async function getCurrentUser(config = {}) {
  const response = await axiosInstance.get('/auth/me', config);
  return response.data.data;
}
