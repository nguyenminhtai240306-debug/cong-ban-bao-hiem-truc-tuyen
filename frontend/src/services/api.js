import axios from 'axios';

/**
 * Axios client chuẩn bị sẵn để kết nối Backend PHP/Laravel REST API.
 * Mặc định gọi http://localhost:8000/api (hoặc VITE_API_URL trong .env).
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
