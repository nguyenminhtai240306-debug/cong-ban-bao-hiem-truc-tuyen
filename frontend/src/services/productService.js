import api from './api';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export async function getCompanyConfigApi() {
  const { data } = await api.get('/config/company');
  return data.company;
}

export async function getMotorbikeProductApi() {
  const { data } = await api.get('/products/motorbike');
  return data;
}

export async function getTravelProductApi() {
  const { data } = await api.get('/products/travel');
  return data;
}

export async function createQuoteApi(payload) {
  const { data } = await api.post('/quotes', payload);
  return data.quote;
}

export async function getQuoteApi(quoteCode) {
  const { data } = await api.get(`/quotes/${encodeURIComponent(quoteCode)}`);
  return data.quote;
}

export function getPolicyRulesPdfUrl() {
  return `${API_BASE_URL}/products/motorbike/rules-pdf`;
}

export function getTravelPolicyRulesPdfUrl() {
  return `${API_BASE_URL}/products/travel/rules-pdf`;
}
