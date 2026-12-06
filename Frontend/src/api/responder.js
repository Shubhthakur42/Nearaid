import axiosInstance from './axiosInstance';

export async function applyToBeResponder({ note }) {
  const response = await axiosInstance.post('/responder/apply', { note });
  return response.data.data;
}
