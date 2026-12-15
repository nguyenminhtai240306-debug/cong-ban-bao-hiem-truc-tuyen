import api from './api';

export async function initiatePaymentApi(orderCode) {
  const { data } = await api.post(`/orders/${encodeURIComponent(orderCode)}/pay`);
  return data.payment;
}

export async function simulateFakePaymentApi(payload) {
  const { data } = await api.post('/payments/fake/simulate', payload);
  return data;
}
