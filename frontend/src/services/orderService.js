import api from './api';

export async function createOrderApi(payload) {
  const { data } = await api.post('/orders', payload);
  return data.order;
}

export async function getOrderApi(orderCode) {
  const { data } = await api.get(`/orders/${encodeURIComponent(orderCode)}`);
  return data.order;
}

export async function getMyOrdersApi(status = '') {
  const params = status ? { status } : {};
  const { data } = await api.get('/my/orders', { params });
  return data;
}
