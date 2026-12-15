import React, { useEffect, useMemo, useState } from 'react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { useCompany } from '../../context/CompanyContext';
import { getOrderApi } from '../../services/orderService';
import { initiatePaymentApi } from '../../services/paymentService';
import {
  downloadCertificatePdfApi,
  resendCertificateEmailApi
} from '../../services/certificateService';

const formatVnd = (n) => `${Math.round(n || 0).toLocaleString('vi-VN')} đ`;

function buildDemoQrPath() {
  const N = 25;
  let s = 142;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let d = '';
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const inFinder = (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
      let on;
      if (inFinder) {
        const fx = x < 8 ? x : x - (N - 7);
        const fy = y < 8 ? y : y - (N - 7);
        on =
          fx >= 0 &&
          fx < 7 &&
          fy >= 0 &&
          fy < 7 &&
          (fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4));
      } else {
        on = rnd() < 0.5;
      }
      if (on) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return d;
}

export default function KetQuaPage({ navigate }) {
  const { company } = useCompany();
  const qrPath = useMemo(() => buildDemoQrPath(), []);

  const searchParams = new URLSearchParams(window.location.search);
  const orderCodeFromUrl = searchParams.get('order') || searchParams.get('orderCode') || '';
  const fallbackOrderCode = (() => {
    try {
      return JSON.parse(sessionStorage.getItem('active_order') || 'null')?.order_code || '';
    } catch {
      return '';
    }
  })();
  const orderCode = orderCodeFromUrl || fallbackOrderCode;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(orderCode));
  const [error, setError] = useState('');
  const [retrying, setRetrying] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [actionMsg, setActionMsg] = useState('');
  const [actionErr, setActionErr] = useState('');

  // Chi doc trang thai that tu Backend (KHONG bao gio dung tham so tren Return URL de xac nhan thanh toan)
  useEffect(() => {
    if (!orderCode) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let pollTimer = null;
    let attempts = 0;

    const fetchOrder = async () => {
      try {
        const data = await getOrderApi(orderCode);
        if (cancelled) return;
        setOrder(data);
        setError('');
        setLoading(false);

        if (data.status === 'paid') {
          sessionStorage.removeItem('active_order');
          sessionStorage.removeItem('active_quote');
          return;
        }

        // Neu don van pending (dang cho IPN tu MoMo), tu kiem tra lai toi da 8 lan
        if (data.status === 'pending' && attempts < 8) {
          attempts += 1;
          pollTimer = setTimeout(fetchOrder, 2000);
        }
      } catch (err) {
        if (cancelled) return;
        setError(err.response?.data?.message || 'Không tải được trạng thái đơn hàng.');
        setLoading(false);
      }
    };

    fetchOrder();

    return () => {
      cancelled = true;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [orderCode]);

  const handleRetryPayment = async () => {
    if (!order?.order_code) return;
    setRetrying(true);
    setError('');
    try {
      const payment = await initiatePaymentApi(order.order_code);
      if (payment?.pay_url) {
        if (payment.pay_url.startsWith(window.location.origin)) {
          const internalPath = payment.pay_url.slice(window.location.origin.length);
          if (navigate) {
            navigate(internalPath);
          } else {
            window.location.href = internalPath;
          }
          return;
        }
        window.location.href = payment.pay_url;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể khởi tạo thanh toán lại cho đơn này.');
    } finally {
      setRetrying(false);
    }
  };

  const handleDownloadPdf = async (e) => {
    e.preventDefault();
    if (!order?.certificate_number) return;
    setDownloadingPdf(true);
    setActionErr('');
    setActionMsg('');
    try {
      await downloadCertificatePdfApi(order.certificate_number);
      setActionMsg(`Đã tải xuống tệp ${order.certificate_number}.pdf.`);
    } catch (err) {
      setActionErr(err.response?.data?.message || 'Không thể tải file PDF giấy chứng nhận. Vui lòng thử lại.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleResendEmail = async () => {
    if (!order?.certificate_number) return;
    setResendingEmail(true);
    setActionErr('');
    setActionMsg('');
    try {
      const res = await resendCertificateEmailApi(order.certificate_number);
      setActionMsg(res.message || `Đã gửi lại Giấy chứng nhận tới ${order.owner_email}.`);
    } catch (err) {
      setActionErr(err.response?.data?.message || 'Không thể gửi lại email lúc này. Vui lòng thử lại sau ít phút.');
    } finally {
      setResendingEmail(false);
    }
  };

  // Truong hop co don that nhung CHUA thanh toan (pending / failed / expired) -> hien trang thai thuc & nut thanh toan lai
  const showNonPaidState = order && order.status !== 'paid';
  const isTravel = order?.product_type === 'travel';
  const paymentLabel =
    order?.payment_driver === 'momo' ? 'Ví MoMo (sandbox)' : 'Ví MoMo (thử)';

  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '16px', lineHeight: 1.6, background: '#F5F5F5', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header active={isTravel ? 'dulich' : 'xe'} />

      <div className="wrap" style={{ paddingTop: '40px', paddingBottom: '64px', display: 'flex', flexDirection: 'column', gap: '28px', flex: '1 1 auto', width: '100%' }}>
        {loading && (
          <section className="card" style={{ padding: '36px', textAlign: 'center' }}>
            <p style={{ margin: 0, color: '#3F3E43', fontWeight: 500 }}>
              Đang kiểm tra trạng thái thanh toán từ hệ thống...
            </p>
          </section>
        )}

        {!loading && error && (
          <section className="card" style={{ padding: '32px' }}>
            <div role="alert" style={{ padding: '14px 18px', borderRadius: '12px', background: '#FDE8E6', color: '#A8251B', marginBottom: '18px', fontWeight: 500 }}>
              {error}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <a className="btn" href="/TinhPhi">Quay lại tính phí</a>
              <a className="btn-o" href="/TaiKhoan">Xem hợp đồng của tôi</a>
            </div>
          </section>
        )}

        {!loading && showNonPaidState && (
          <section className="card" style={{ padding: '36px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center' }}>
              <span
                style={{
                  flex: 'none',
                  width: '72px',
                  height: '72px',
                  borderRadius: '50%',
                  background: order.status === 'pending' ? '#FFF4DB' : '#FDE8E6',
                  color: order.status === 'pending' ? '#6B4500' : '#A8251B',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'Montserrat, Arial, sans-serif',
                  fontWeight: 800,
                  fontSize: '28px'
                }}
              >
                {order.status === 'pending' ? '…' : '!'}
              </span>
              <div style={{ flex: '1 1 320px' }}>
                <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '28px', fontWeight: 800, color: '#2F2E33', margin: '0 0 4px' }}>
                  {order.status === 'expired'
                    ? 'Đơn hàng đã hết hạn thanh toán'
                    : order.status === 'failed'
                      ? 'Thanh toán chưa hoàn tất'
                      : 'Đang chờ xác nhận thanh toán (IPN)'}
                </h1>
                <p style={{ margin: 0 }}>
                  {order.status === 'expired'
                    ? 'Đơn hàng đã quá thời gian giữ chỗ 30 phút. Vui lòng tạo đơn mới.'
                    : order.status === 'failed'
                      ? 'Giao dịch vừa rồi bị hủy hoặc thất bại. Bạn có thể thanh toán lại cùng đơn hàng này khi vẫn còn hạn giữ chỗ.'
                      : 'Hệ thống chỉ xác nhận thanh toán và cấp giấy chứng nhận khi nhận được thông báo IPN hợp lệ từ cổng thanh toán.'}
                </p>
              </div>
            </div>

            <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px 24px', padding: '18px 20px', borderRadius: '14px', background: '#FAF9F7' }}>
              <div><dt className="k">Mã đơn</dt><dd className="v" style={{ margin: 0 }}>{order.order_code}</dd></div>
              <div><dt className="k">Số tiền</dt><dd className="v" style={{ margin: 0 }}>{formatVnd(order.total_amount)}</dd></div>
              <div><dt className="k">{isTravel ? 'Điểm đến' : 'Biển số'}</dt><dd className="v" style={{ margin: 0 }}>{isTravel ? order.destination : order.license_plate}</dd></div>
              <div><dt className="k">Giữ đơn đến</dt><dd className="v" style={{ margin: 0 }}>{order.expires_at_time}</dd></div>
            </dl>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              {order.is_payable ? (
                <button type="button" className="btn" disabled={retrying} onClick={handleRetryPayment}>
                  {retrying ? 'Đang chuyển sang cổng thanh toán...' : 'Thanh toán lại đơn này'}
                </button>
              ) : (
                <a className="btn" href="/TinhPhi">Tính phí & tạo đơn mới</a>
              )}
              <a className="btn-o" href="/TaiKhoan">Xem hợp đồng của tôi</a>
            </div>
          </section>
        )}

        {!loading && !error && !showNonPaidState && (
          <>
            <section className="card" style={{ padding: '36px', display: 'flex', flexWrap: 'wrap', gap: '24px 40px', alignItems: 'center' }}>
              <div style={{ flex: '1 1 420px', display: 'flex', gap: '20px', alignItems: 'center' }}>
                <span style={{ flex: 'none', width: '72px', height: '72px', borderRadius: '50%', background: '#E6F4EC', color: '#17663A', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </span>
                <div>
                  <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '30px', fontWeight: 800, color: '#2F2E33', margin: '0 0 4px' }}>
                    Thanh toán thành công
                  </h1>
                  <p style={{ margin: 0 }}>
                    Giấy chứng nhận đã được gửi tới <strong style={{ color: '#2F2E33' }}>{order?.owner_email || 'minhkhoa@example.com'}</strong>
                  </p>
                </div>
              </div>

              <dl style={{ flex: '1 1 440px', margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px 24px' }}>
                <div>
                  <dt className="k">Mã đơn</dt>
                  <dd className="v" style={{ margin: 0 }}>{order?.order_code || 'DH-270915-00142'}</dd>
                </div>
                <div>
                  <dt className="k">Số tiền</dt>
                  <dd className="v" style={{ margin: 0 }}>{order ? formatVnd(order.total_amount) : '66.000 đ'}</dd>
                </div>
                <div>
                  <dt className="k">Thanh toán qua</dt>
                  <dd className="v" style={{ margin: 0 }}>{order ? paymentLabel : 'Ví MoMo (thử)'}</dd>
                </div>
                <div>
                  <dt className="k">Thời gian</dt>
                  <dd className="v" style={{ margin: 0 }}>{order?.paid_at_formatted || '09:42, 15/09/2027'}</dd>
                </div>
              </dl>
            </section>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '28px', alignItems: 'flex-start' }}>
              <section
                aria-label="Giấy chứng nhận bảo hiểm"
                style={{
                  flex: '1 1 620px',
                  minWidth: 0,
                  position: 'relative',
                  overflow: 'hidden',
                  background: '#FFFFFF',
                  border: '1px solid #E8D9C9',
                  borderRadius: '6px',
                  padding: '36px 40px',
                  boxSizing: 'border-box',
                  boxShadow: '0 10px 30px rgba(60, 30, 10, 0.08)'
                }}
              >
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%) rotate(-24deg)',
                    whiteSpace: 'nowrap',
                    fontFamily: 'Montserrat, Arial, sans-serif',
                    fontWeight: 800,
                    fontSize: '40px',
                    letterSpacing: '0.04em',
                    color: 'rgba(244, 118, 63, 0.16)',
                    pointerEvents: 'none'
                  }}
                >
                  {company.watermark_text || 'BẢN THỬ NGHIỆM – KHÔNG CÓ GIÁ TRỊ'}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap', paddingBottom: '16px', borderBottom: '4px solid #F4763F' }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#F4763F', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="M9 12l2 2 4-4" />
                      </svg>
                    </span>
                    <span style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, color: '#2F2E33', letterSpacing: '0.02em' }}>
                      {company.short_name || 'BẢO HIỂM ABC'}
                    </span>
                  </div>
                  <span style={{ fontSize: '14px', color: '#3F3E43' }}>
                    Số: <strong style={{ color: '#2F2E33' }}>{order?.certificate_number || 'ABC-XM-27-000142'}</strong>
                  </span>
                </div>

                <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '18px', lineHeight: 1.4, fontWeight: 800, color: '#2F2E33', textAlign: 'center', margin: '24px auto 24px', maxWidth: '520px' }}>
                  {isTravel
                    ? 'GIẤY CHỨNG NHẬN BẢO HIỂM DU LỊCH TRONG NƯỚC'
                    : 'GIẤY CHỨNG NHẬN BẢO HIỂM BẮT BUỘC TRÁCH NHIỆM DÂN SỰ CỦA CHỦ XE MÔ TÔ, XE GẮN MÁY'}
                </h2>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px 32px' }}>
                  <dl style={{ flex: '1 1 340px', margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px 24px' }}>
                    <div>
                      <dt className="k">{isTravel ? 'Người mua / Đại diện' : 'Chủ xe'}</dt>
                      <dd className="v" style={{ margin: 0 }}>{order?.owner_name || 'Lê Minh Khoa'}</dd>
                    </div>
                    {isTravel ? (
                      <div>
                        <dt className="k">Điểm đến</dt>
                        <dd className="v" style={{ margin: 0 }}>
                          {order.destination} ({order.travelers_count} người · {order.trip_days} ngày)
                        </dd>
                      </div>
                    ) : (
                      <div>
                        <dt className="k">Biển số</dt>
                        <dd className="v" style={{ margin: 0 }}>{order?.license_plate || '59X1-234.56'}</dd>
                      </div>
                    )}
                    <div style={{ gridColumn: '1 / -1' }}>
                      <dt className="k">Địa chỉ</dt>
                      <dd className="v" style={{ margin: 0 }}>{order?.owner_address || '12 Nguyễn Trãi, Phường Bến Thành, TP. Hồ Chí Minh'}</dd>
                    </div>
                    <div>
                      <dt className="k">{isTravel ? 'Gói bảo hiểm' : 'Loại xe'}</dt>
                      <dd className="v" style={{ margin: 0 }}>
                        {isTravel ? order.travel_package_name : order?.vehicle_type_name || 'Mô tô 2 bánh trên 50 cc'}
                      </dd>
                    </div>
                    <div>
                      <dt className="k">{isTravel ? 'Phí (0% VAT)' : 'Phí (đã gồm VAT)'}</dt>
                      <dd className="v" style={{ margin: 0 }}>{order ? formatVnd(order.total_amount) : '66.000 đ'}</dd>
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <dt className="k">Thời hạn bảo hiểm</dt>
                      <dd className="v" style={{ margin: 0 }}>
                        {order
                          ? `Từ 00:00 ngày ${order.start_date_formatted} đến 24:00 ngày ${order.end_date_formatted}`
                          : 'Từ 00:00 ngày 15/09/2027 đến 24:00 ngày 14/09/2028'}
                      </dd>
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <dt className="k">{isTravel ? 'Quyền lợi tối đa' : 'Mức trách nhiệm'}</dt>
                      <dd className="v" style={{ margin: 0 }}>
                        {isTravel
                          ? `Tai nạn: ${order.travel_package_limits?.accident_limit || 'Theo gói'} · Y tế: ${order.travel_package_limits?.medical_limit || 'Theo gói'}`
                          : 'Về người: 150.000.000 đ/người/vụ · Về tài sản: 50.000.000 đ/vụ'}
                      </dd>
                    </div>
                    {isTravel && Array.isArray(order.travelers) && order.travelers.length > 0 && (
                      <div style={{ gridColumn: '1 / -1' }}>
                        <dt className="k">Người được bảo hiểm ({order.travelers.length})</dt>
                        <dd className="v" style={{ margin: 0 }}>
                          {order.travelers.map((p) => p.name).filter(Boolean).join(', ')}
                        </dd>
                      </div>
                    )}
                  </dl>

                  <figure style={{ flex: '0 0 168px', margin: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    {order?.certificate_qr_svg_data_uri ? (
                      <img
                        src={order.certificate_qr_svg_data_uri}
                        width="160"
                        height="160"
                        alt="Mã QR tra cứu giấy chứng nhận"
                        style={{ background: '#FFFFFF', border: '1px solid #ECE9E6', borderRadius: '8px', padding: '4px', boxSizing: 'border-box' }}
                      />
                    ) : (
                      <svg width="160" height="160" viewBox="-2 -2 29 29" shapeRendering="crispEdges" role="img" aria-label="Mã QR tra cứu giấy chứng nhận" style={{ background: '#FFFFFF', border: '1px solid #ECE9E6', borderRadius: '8px' }}>
                        <path d={qrPath} fill="#2F2E33" />
                      </svg>
                    )}
                    <figcaption style={{ fontSize: '13px', color: '#6B6B6B', textAlign: 'center' }}>Quét để kiểm tra hiệu lực</figcaption>
                  </figure>
                </div>

                <p style={{ margin: '24px 0 0', paddingTop: '14px', borderTop: '1px solid #ECE9E6', fontSize: '13px', color: '#6B6B6B', display: 'flex', flexWrap: 'wrap', gap: '4px 20px', justifyContent: 'space-between' }}>
                  <span>Cấp điện tử lúc {order?.certificate_issued_at_formatted || '09:42 ngày 15/09/2027'}</span>
                  <span>Hotline bồi thường {company.hotline || '1900 xxxx'}</span>
                </p>
              </section>

              <aside style={{ flex: '1 1 320px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {actionMsg && (
                    <div role="status" style={{ padding: '10px 14px', borderRadius: '10px', background: '#E6F4EC', color: '#17663A', fontSize: '14px', fontWeight: 500 }}>
                      {actionMsg}
                    </div>
                  )}
                  {actionErr && (
                    <div role="alert" style={{ padding: '10px 14px', borderRadius: '10px', background: '#FDE8E6', color: '#A8251B', fontSize: '14px', fontWeight: 500 }}>
                      {actionErr}
                    </div>
                  )}
                  <button
                    className="btn"
                    type="button"
                    disabled={downloadingPdf || !order?.certificate_number}
                    onClick={handleDownloadPdf}
                    style={{ opacity: downloadingPdf || !order?.certificate_number ? 0.65 : 1 }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                    </svg>
                    {downloadingPdf ? 'Đang tải PDF...' : 'Tải giấy chứng nhận (PDF)'}
                  </button>
                  <button
                    className="btn-o"
                    type="button"
                    disabled={resendingEmail || !order?.certificate_number}
                    onClick={handleResendEmail}
                    style={{ opacity: resendingEmail || !order?.certificate_number ? 0.65 : 1 }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="M22 6l-10 7L2 6" />
                    </svg>
                    {resendingEmail ? 'Đang gửi email...' : 'Gửi lại email'}
                  </button>
                  <a className="btn-o" href="/TaiKhoan?tab=orders">Xem đơn hàng của tôi</a>
                </div>

                <div className="card" style={{ padding: '24px' }}>
                  <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '16px', fontWeight: 700, color: '#2F2E33', margin: '0 0 12px' }}>Cần biết</h2>
                  <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '15px' }}>
                    <li>Khi được kiểm tra, xuất trình file PDF hoặc mã QR trên điện thoại.</li>
                    <li>Chúng tôi nhắc tái tục qua email 30 ngày và 7 ngày trước khi hết hạn.</li>
                    <li>Thông tin sai? Gọi hotline để hủy và cấp lại; giấy chứng nhận đã cấp không sửa trực tiếp được.</li>
                  </ul>
                </div>
              </aside>
            </div>
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}
