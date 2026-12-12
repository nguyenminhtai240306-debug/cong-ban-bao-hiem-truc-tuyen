import api from './api';

export async function registerApi(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data;
}

export async function loginApi(payload) {
  const { data } = await api.post('/auth/login', payload);
  return data;
}

export async function meApi() {
  const { data } = await api.get('/auth/me');
  return data;
}

export async function logoutApi() {
  const { data } = await api.post('/auth/logout');
  return data;
}
