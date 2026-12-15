import React, { useEffect, useState } from 'react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { getOrderApi } from '../../services/orderService';
import { simulateFakePaymentApi } from '../../services/paymentService';

const formatVnd = (n) => `${Math.round(n || 0).toLocaleString('vi-VN')} đ`;

export default function FakePayPage({ navigate }) {
  const params = new URLSearchParams(window.location.search);
  const orderCode = params.get('order') || '';
  const requestId = params.get('tx') || '';

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submittingAction, setSubmittingAction] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderCode) {
      setError('Thiếu mã đơn hàng để thanh toán.');
      setLoading(false);
      return;
    }

    let mounted = true;
    getOrderApi(orderCode)
      .then((data) => {
        if (mounted) setOrder(data);
      })
      .catch((err) => {
        if (mounted) {
          setError(err.response?.data?.message || 'Không tải được thông tin đơn hàng.');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [orderCode]);

  const handleAction = async (action) => {
    setSubmittingAction(action);
    setError('');
    try {
      const res = await simulateFakePaymentApi({
        order_code: orderCode,
        request_id: requestId || undefined,
        action
      });
      const target = res.redirect_url || `/KetQua?order=${encodeURIComponent(orderCode)}`;
      if (navigate) {
        navigate(target, { replace: true });
      } else {
        window.location.href = target;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể gửi thông báo IPN giả lập.');
      setSubmittingAction('');
    }
  };

  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '16px', lineHeight: 1.6, background: '#F5F5F5', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header active="xe" locked />

      <main style={{ flex: '1 1 auto' }}>
        <div className="wrap">
          <div className="card" style={{ overflow: 'hidden', boxShadow: '0 14px 36px rgba(47,46,51,0.08)' }}>
            <div style={{ background: '#A50064', color: '#FFFFFF', padding: '22px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <strong style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '19px', display: 'block' }}>
                  Cổng thanh toán MoMo (Chế độ giả lập local)
                </strong>
                <span style={{ fontSize: '13px', opacity: 0.9 }}>
                  PAYMENT_DRIVER=fake · Bấm nút bên dưới để hệ thống tự ký HMAC và gửi IPN về Backend
                </span>
              </div>
              <span style={{ padding: '4px 12px', borderRadius: '999px', background: 'rgba(255,255,255,0.2)', fontSize: '12.5px', fontWeight: 700 }}>
                MÔI TRƯỜNG THỬ
              </span>
            </div>

            <div style={{ padding: '28px' }}>
              {loading && <p style={{ margin: 0, textAlign: 'center', color: '#6B6B6B' }}>Đang tải thông tin giao dịch...</p>}

              {error && (
                <div role="alert" style={{ padding: '14px 16px', borderRadius: '12px', background: '#FDE8E6', color: '#A8251B', marginBottom: '16px', fontSize: '14.5px', fontWeight: 500 }}>
                  {error}
                </div>
              )}

              {!loading && order && (
                <>
                  <div className="row">
                    <span>Mã đơn hàng</span>
                    <strong style={{ color: '#2F2E33' }}>{order.order_code}</strong>
                  </div>
                  <div className="row">
                    <span>Sản phẩm</span>
                    <span style={{ color: '#2F2E33', textAlign: 'right' }}>TNDS xe máy · {order.license_plate}</span>
                  </div>
                  <div className="row">
                    <span>Chủ xe</span>
                    <span style={{ color: '#2F2E33' }}>{order.owner_name}</span>
                  </div>
                  <div className="row" style={{ borderBottom: '1px solid #ECE9E6' }}>
                    <span>Giữ đơn đến</span>
                    <span style={{ color: '#2F2E33' }}>{order.expires_at_time}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '18px 0 22px' }}>
                    <span style={{ fontWeight: 700, color: '#2F2E33' }}>Số tiền thanh toán</span>
                    <strong style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '30px', color: '#A50064' }}>
                      {formatVnd(order.total_amount)}
                    </strong>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <button
                      type="button"
                      className="btn-ok"
                      disabled={Boolean(submittingAction)}
                      onClick={() => handleAction('success')}
                    >
                      {submittingAction === 'success' ? 'Đang gửi IPN thành công...' : 'Thanh toán thành công'}
                    </button>
                    <button
                      type="button"
                      className="btn-bad"
                      disabled={Boolean(submittingAction)}
                      onClick={() => handleAction('fail')}
                    >
                      {submittingAction === 'fail' ? 'Đang gửi IPN thất bại...' : 'Thanh toán thất bại'}
                    </button>
                    <button
                      type="button"
                      className="btn-o"
                      disabled={Boolean(submittingAction)}
                      onClick={() => handleAction('cancel')}
                    >
                      {submittingAction === 'cancel' ? 'Đang hủy giao dịch...' : 'Hủy giao dịch'}
                    </button>
                  </div>

                  <p style={{ margin: '18px 0 0', fontSize: '13px', color: '#6B6B6B', textAlign: 'center' }}>
                    Sau khi bấm, Backend kiểm tra chữ ký HMAC, đối chiếu số tiền, khóa dòng (lockForUpdate) và chỉ cấp GCN khi IPN hợp lệ.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
