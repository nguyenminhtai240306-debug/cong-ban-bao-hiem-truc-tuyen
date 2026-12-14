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

export async function sendPhoneOtpApi(phone) {
  const { data } = await api.post('/auth/phone/send-otp', { phone });
  return data;
}

export async function verifyPhoneOtpApi(phone, code) {
  const { data } = await api.post('/auth/phone/verify-otp', { phone, code });
  return data;
}

export async function getProfileApi() {
  const { data } = await api.get('/my/profile');
  return data;
}

export async function updateProfileApi(payload) {
  const { data } = await api.put('/my/profile', payload);
  return data;
}

export async function updatePasswordApi(payload) {
  const { data } = await api.put('/my/password', payload);
  return data;
}

export async function getNotificationSettingsApi() {
  const { data } = await api.get('/my/notification-settings');
  return data;
}

export async function updateNotificationSettingsApi(payload) {
  const { data } = await api.put('/my/notification-settings', payload);
  return data;
}
