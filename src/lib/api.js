import axios from 'axios';

const normalizeBaseUrl = (value) => {
  if (!value) return null;
  if (value.startsWith('http://') || value.startsWith('https://')) {
    return value;
  }
  return `https://${value.replace(/^\/+/, '')}`;
};

const apiBase =
  normalizeBaseUrl(import.meta.env.VITE_API_URL) || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: apiBase,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const parseApiError = (error) => {
  return error.response?.data?.message || error.message || 'Request failed';
};

export default api;
