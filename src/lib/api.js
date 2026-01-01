import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const parseApiError = (error) => {
  return error.response?.data?.message || error.message || 'Request failed';
};

export default api;
