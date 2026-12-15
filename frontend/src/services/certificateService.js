import api from './api';

export async function downloadCertificatePdfApi(certificateNumber) {
  const response = await api.get(
    `/certificates/${encodeURIComponent(certificateNumber)}/download`,
    { responseType: 'blob' }
  );

  const blob = new Blob([response.data], { type: 'application/pdf' });
  const blobUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = `${certificateNumber}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
}

export async function resendCertificateEmailApi(certificateNumber) {
  const { data } = await api.post(
    `/certificates/${encodeURIComponent(certificateNumber)}/resend-email`
  );
  return data;
}

export async function lookupCertificateApi(params) {
  const { data } = await api.get('/certificates/lookup', { params });
  return data.certificate;
}
