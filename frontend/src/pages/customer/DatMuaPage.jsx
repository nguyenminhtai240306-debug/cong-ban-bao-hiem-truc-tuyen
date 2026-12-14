import React, { useEffect, useState } from 'react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { useAuth } from '../../context/AuthContext';
import { useCompany } from '../../context/CompanyContext';
import {
  getMotorbikeProductApi,
  getPolicyRulesPdfUrl,
  getQuoteApi
} from '../../services/productService';
import { createOrderApi, getOrderApi } from '../../services/orderService';

const PAYMENT_METHODS = [
  { short: 'MoMo', label: 'Ví MoMo', note: 'Quét mã QR hoặc mở ứng dụng MoMo' },
  { short: 'VNPay', label: 'VNPay', note: 'Thẻ ATM nội địa, QR ngân hàng' }
];

const VN_PHONE_REGEX = /^0[35789]\d{8}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VN_PLATE_REGEX = /^\d{2}[-\s]?[A-Z]{1,2}\d?[-\s]?(?:\d{3}\.\d{2}|\d{4,5})$/i;
const SERIAL_REGEX = /^[A-Z0-9\-]{5,50}$/i;

const formatVnd = (n) => `${Math.round(n || 0).toLocaleString('vi-VN')} đ`;

function getTodayIso() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function formatCountdown(seconds) {
  const safe = Math.max(0, Number(seconds) || 0);
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function validateOrderForm(form) {
  const errors = {};
  const name = form.owner_name.trim();
  const phoneClean = form.owner_phone.replace(/[\s.\-]+/g, '').trim();
  const email = form.owner_email.trim();
  const address = form.owner_address.trim();
  const plate = form.license_plate.replace(/\s+/g, ' ').trim();
  const chassis = form.chassis_number.trim();
  const engine = form.engine_number.trim();

  if (name.length < 2) {
    errors.owner_name = 'Vui lòng nhập họ và tên chủ xe (ít nhất 2 ký tự).';
  }
  if (!VN_PHONE_REGEX.test(phoneClean)) {
    errors.owner_phone = 'Số điện thoại không đúng định dạng Việt Nam (10 số, bắt đầu bằng 03, 05, 07, 08 hoặc 09).';
  }
  if (!EMAIL_REGEX.test(email)) {
    errors.owner_email = 'Địa chỉ email không đúng định dạng.';
  }
  if (address.length < 5) {
    errors.owner_address = 'Vui lòng nhập đầy đủ địa chỉ chủ xe.';
  }

  if (plate) {
    if (!VN_PLATE_REGEX.test(plate)) {
      errors.license_plate = 'Biển số xe không đúng định dạng Việt Nam (ví dụ: 59X1-234.56 hoặc 29AA-123.45).';
    }
    if (chassis && !SERIAL_REGEX.test(chassis)) {
      errors.chassis_number = 'Số khung chỉ gồm chữ không dấu, số, dấu gạch ngang (tối thiểu 5 ký tự).';
    }
    if (engine && !SERIAL_REGEX.test(engine)) {
      errors.engine_number = 'Số máy chỉ gồm chữ không dấu, số, dấu gạch ngang (tối thiểu 5 ký tự).';
    }
  } else {
    if (!SERIAL_REGEX.test(chassis)) {
      errors.chassis_number = 'Chưa có biển số thì vui lòng nhập số khung (ít nhất 5 ký tự chữ/số).';
    }
    if (!SERIAL_REGEX.test(engine)) {
      errors.engine_number = 'Chưa có biển số thì vui lòng nhập số máy (ít nhất 5 ký tự chữ/số).';
    }
  }

  if (!form.agreed_terms) {
    errors.agreed_terms = 'Bạn cần đồng ý với Quy tắc bảo hiểm và Chính sách xử lý dữ liệu cá nhân.';
  }

  return errors;
}

export default function DatMuaPage() {
  const { user } = useAuth();
  const { company } = useCompany();
  const rulesPdfUrl = getPolicyRulesPdfUrl();

  const [selectedPay, setSelectedPay] = useState(0);
  const [quoteInfo, setQuoteInfo] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('active_quote') || 'null');
    } catch {
      return null;
    }
  });
  const [fallbackVehicle, setFallbackVehicle] = useState({
    id: 1,
    name: 'Xe mô tô 2 bánh trên 50 cc',
    annual_price: 60000
  });
  const [createdOrder, setCreatedOrder] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('active_order') || 'null');
    } catch {
      return null;
    }
  });
  const [remainingSeconds, setRemainingSeconds] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem('active_order') || 'null');
      if (saved?.expires_at) {
        return Math.max(0, Math.floor((new Date(saved.expires_at).getTime() - Date.now()) / 1000));
      }
    } catch {
      // ignore
    }
    return 1800;
  });

  const [form, setForm] = useState({
    owner_name: user?.name || '',
    owner_phone: user?.phone || '',
    owner_email: user?.email || '',
    owner_address: '',
    license_plate: quoteInfo?.license_plate || '59X1-234.56',
    chassis_number: '',
    engine_number: '',
    agreed_terms: false
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Tu dong dien ten/email/SDT tu tai khoan dang dang nhap neu o dang trong
  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      owner_name: prev.owner_name || user.name || '',
      owner_phone: prev.owner_phone || user.phone || '',
      owner_email: prev.owner_email || user.email || ''
    }));
  }, [user]);

  // Xac thuc lai bao gia tu backend hoac nap loai xe mac dinh
  useEffect(() => {
    let mounted = true;
    if (quoteInfo?.quote_code) {
      getQuoteApi(quoteInfo.quote_code)
        .then((freshQuote) => {
          if (!mounted) return;
          setQuoteInfo((prev) => ({
            ...freshQuote,
            license_plate: prev?.license_plate || freshQuote.license_plate || ''
          }));
        })
        .catch(() => {
          if (!mounted) return;
          setQuoteInfo(null);
          sessionStorage.removeItem('active_quote');
        });
    } else {
      getMotorbikeProductApi()
        .then((res) => {
          if (!mounted) return;
          if (Array.isArray(res.vehicle_types) && res.vehicle_types.length > 0) {
            setFallbackVehicle(res.vehicle_types[0]);
          }
        })
        .catch(() => {
          // ignore
        });
    }

    if (createdOrder?.order_code) {
      getOrderApi(createdOrder.order_code)
        .then((freshOrder) => {
          if (!mounted) return;
          setCreatedOrder(freshOrder);
          setRemainingSeconds(freshOrder.remaining_seconds ?? 0);
          sessionStorage.setItem('active_order', JSON.stringify(freshOrder));
        })
        .catch(() => {
          if (!mounted) return;
          setCreatedOrder(null);
          sessionStorage.removeItem('active_order');
        });
    }

    return () => {
      mounted = false;
    };
  }, []);

  // Dem nguoc thoi gian giu don 30 phut theo thoi gian thuc
  useEffect(() => {
    if (!createdOrder || createdOrder.status === 'paid') return;
    const timer = setInterval(() => {
      const secs = Math.max(
        0,
        Math.floor((new Date(createdOrder.expires_at).getTime() - Date.now()) / 1000)
      );
      setRemainingSeconds(secs);
      if (secs === 0 && createdOrder.status !== 'expired') {
        setCreatedOrder((prev) => (prev ? { ...prev, status: 'expired', is_payable: false } : prev));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [createdOrder]);

  const handleFieldChange = (key) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [key]: val }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (generalError) setGeneralError('');
    if (statusMessage) setStatusMessage('');
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    setGeneralError('');

    const clientErrors = validateOrderForm(form);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setGeneralError('Vui lòng kiểm tra lại các trường thông tin được đánh dấu.');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    try {
      const payload = {
        quote_code: quoteInfo?.quote_code || undefined,
        vehicle_type_id: quoteInfo?.quote_code ? undefined : fallbackVehicle.id,
        years: quoteInfo?.quote_code ? undefined : 1,
        start_date: quoteInfo?.quote_code ? undefined : getTodayIso(),
        owner_name: form.owner_name.trim(),
        owner_phone: form.owner_phone.trim(),
        owner_email: form.owner_email.trim(),
        owner_address: form.owner_address.trim(),
        license_plate: form.license_plate.trim() || null,
        chassis_number: form.chassis_number.trim() || null,
        engine_number: form.engine_number.trim() || null,
        agreed_terms: form.agreed_terms
      };

      const order = await createOrderApi(payload);
      setCreatedOrder(order);
      setRemainingSeconds(order.remaining_seconds ?? 1800);
      sessionStorage.setItem('active_order', JSON.stringify(order));
      setStatusMessage(
        `Đã tạo đơn ${order.order_code} ở trạng thái Chờ thanh toán (giữ đơn 30 phút đến ${order.expires_at_time}). Bước 5 sẽ nối trực tiếp nút này sang cổng ${PAYMENT_METHODS[selectedPay].label}.`
      );
    } catch (err) {
      const res = err.response;
      if (res?.status === 422 && res.data?.errors) {
        const mapped = {};
        Object.entries(res.data.errors).forEach(([k, v]) => {
          mapped[k] = Array.isArray(v) ? v[0] : String(v);
        });
        setFieldErrors(mapped);
        setGeneralError(res.data.message || 'Vui lòng kiểm tra lại thông tin đã nhập.');
      } else {
        setGeneralError(res?.data?.message || 'Không thể tạo đơn hàng. Vui lòng thử lại.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const displayVehicleName =
    createdOrder?.vehicle_type_name || quoteInfo?.vehicle_type_name || fallbackVehicle.name;
  const displayYears = createdOrder?.years || quoteInfo?.years || 1;
  const displayStartText =
    createdOrder?.start_date_formatted || quoteInfo?.start_date_formatted || getTodayIso().split('-').reverse().join('/');
  const displayEndText =
    createdOrder?.end_date_formatted || quoteInfo?.end_date_formatted || 'sau 1 năm';
  const displayBaseFee =
    createdOrder?.base_fee ?? quoteInfo?.base_fee ?? fallbackVehicle.annual_price;
  const displayVatRate =
    createdOrder?.vat_rate ?? quoteInfo?.vat_rate ?? company.vat_rate ?? 10;
  const displayVatAmount =
    createdOrder?.vat_amount ??
    quoteInfo?.vat_amount ??
    Math.round(displayBaseFee * (displayVatRate / 100));
  const displayTotal =
    createdOrder?.total_amount ?? quoteInfo?.total_amount ?? displayBaseFee + displayVatAmount;

  const isExpired = createdOrder?.status === 'expired' || (createdOrder && remainingSeconds === 0);
  const badgeText = !createdOrder
    ? 'Chờ thanh toán'
    : isExpired
      ? 'Hết hạn'
      : createdOrder.status === 'paid'
        ? 'Đã thanh toán'
        : 'Chờ thanh toán';
  const badgeBg = isExpired ? '#EFEDEA' : createdOrder?.status === 'paid' ? '#E6F4EC' : '#FFF4DB';
  const badgeColor = isExpired ? '#57555A' : createdOrder?.status === 'paid' ? '#17663A' : '#6B4500';

  const errStyle = { display: 'block', fontSize: '13px', color: '#A8251B', marginTop: '5px', paddingLeft: '14px' };

  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '16px', lineHeight: 1.6, background: '#F5F5F5' }}>
      <Header active="xe" />

      <div style={{ background: '#FFFFFF', borderBottom: '1px solid #ECE9E6' }}>
        <ol aria-label="Các bước mua" className="wrap" style={{ listStyle: 'none', margin: '0 auto', paddingTop: '20px', paddingBottom: '20px', display: 'flex', flexWrap: 'wrap', gap: '10px 0', alignItems: 'center' }}>
          <li style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600, color: '#3F3E43' }}>
            <span style={{ width: '30px', height: '30px', borderRadius: '50%', background: '#2F2E33', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </span>
            Tính phí
          </li>
          <li aria-hidden="true" style={{ flex: '1 1 40px', height: '2px', background: '#2F2E33', margin: '0 14px', minWidth: '24px' }} />
          <li aria-current="step" style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700, color: '#B8430F' }}>
            <span style={{ width: '30px', height: '30px', borderRadius: '50%', background: '#B8430F', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>2</span>
            Thông tin và xác nhận
          </li>
          <li aria-hidden="true" style={{ flex: '1 1 40px', height: '2px', background: '#D6D3CF', margin: '0 14px', minWidth: '24px' }} />
          <li style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600, color: '#6B6B6B' }}>
            <span style={{ width: '30px', height: '30px', borderRadius: '50%', border: '2px solid #C9C5C0', boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>3</span>
            Thanh toán
          </li>
          <li aria-hidden="true" style={{ flex: '1 1 40px', height: '2px', background: '#D6D3CF', margin: '0 14px', minWidth: '24px' }} />
          <li style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600, color: '#6B6B6B' }}>
            <span style={{ width: '30px', height: '30px', borderRadius: '50%', border: '2px solid #C9C5C0', boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>4</span>
            Nhận giấy chứng nhận
          </li>
        </ol>
      </div>

      <div className="wrap" style={{ paddingTop: '32px', paddingBottom: '64px', display: 'flex', flexWrap: 'wrap', gap: '28px', alignItems: 'flex-start' }}>
        <form id="order-form" onSubmit={handleCreateOrder} noValidate style={{ flex: '1 1 600px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {generalError && (
            <div role="alert" style={{ padding: '14px 18px', borderRadius: '14px', background: '#FDE8E6', color: '#A8251B', fontSize: '15px', fontWeight: 500 }}>
              {generalError}
            </div>
          )}

          {statusMessage && (
            <div role="status" style={{ padding: '14px 18px', borderRadius: '14px', background: '#E6F4EC', color: '#17663A', fontSize: '15px', fontWeight: 500 }}>
              {statusMessage}
            </div>
          )}

          <section className="card" style={{ padding: '28px' }}>
            <h2 className="ct">Chủ xe, người nhận giấy chứng nhận</h2>
            <div className="grid">
              <label>
                <span className="lbl">Họ và tên</span>
                <input
                  className="in"
                  type="text"
                  autoComplete="name"
                  placeholder="Nguyễn Minh Tài"
                  value={form.owner_name}
                  onChange={handleFieldChange('owner_name')}
                />
                {fieldErrors.owner_name && <span style={errStyle}>{fieldErrors.owner_name}</span>}
              </label>
              <label>
                <span className="lbl">Số điện thoại</span>
                <input
                  className="in"
                  type="tel"
                  autoComplete="tel"
                  placeholder="0912 345 678"
                  value={form.owner_phone}
                  onChange={handleFieldChange('owner_phone')}
                />
                {fieldErrors.owner_phone && <span style={errStyle}>{fieldErrors.owner_phone}</span>}
              </label>
              <label style={{ gridColumn: '1 / -1' }}>
                <span className="lbl">Email</span>
                <input
                  className="in"
                  type="email"
                  autoComplete="email"
                  placeholder="tenban@example.com"
                  value={form.owner_email}
                  onChange={handleFieldChange('owner_email')}
                />
                {fieldErrors.owner_email ? (
                  <span style={errStyle}>{fieldErrors.owner_email}</span>
                ) : (
                  <span className="hint">Giấy chứng nhận PDF sẽ được gửi về email này.</span>
                )}
              </label>
              <label style={{ gridColumn: '1 / -1' }}>
                <span className="lbl">Địa chỉ</span>
                <input
                  className="in"
                  type="text"
                  autoComplete="street-address"
                  placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                  value={form.owner_address}
                  onChange={handleFieldChange('owner_address')}
                />
                {fieldErrors.owner_address && <span style={errStyle}>{fieldErrors.owner_address}</span>}
              </label>
            </div>
          </section>

          <section className="card" style={{ padding: '28px' }}>
            <h2 className="ct">Thông tin xe</h2>
            <div className="grid">
              <label>
                <span className="lbl">Biển số</span>
                <input
                  className="in"
                  type="text"
                  placeholder="Ví dụ: 59X1-234.56"
                  value={form.license_plate}
                  onChange={handleFieldChange('license_plate')}
                />
                {fieldErrors.license_plate && <span style={errStyle}>{fieldErrors.license_plate}</span>}
              </label>
              <label>
                <span className="lbl">Loại xe</span>
                <input className="ro" value={displayVehicleName} readOnly />
              </label>
              <label>
                <span className="lbl">Số khung (không bắt buộc)</span>
                <input
                  className="in"
                  type="text"
                  placeholder="Nhập nếu xe chưa có biển số"
                  value={form.chassis_number}
                  onChange={handleFieldChange('chassis_number')}
                />
                {fieldErrors.chassis_number && <span style={errStyle}>{fieldErrors.chassis_number}</span>}
              </label>
              <label>
                <span className="lbl">Số máy (không bắt buộc)</span>
                <input
                  className="in"
                  type="text"
                  placeholder="Nhập nếu xe chưa có biển số"
                  value={form.engine_number}
                  onChange={handleFieldChange('engine_number')}
                />
                {fieldErrors.engine_number && <span style={errStyle}>{fieldErrors.engine_number}</span>}
              </label>
            </div>
            <p style={{ margin: '16px 0 0', padding: '12px 16px', borderRadius: '12px', background: '#F5F5F5', fontSize: '15px' }}>
              Hiệu lực: <strong style={{ color: '#2F2E33' }}>{displayStartText} đến hết {displayEndText}</strong> ({displayYears} năm)
            </p>
          </section>

          <section className="card" style={{ padding: '28px' }}>
            <h2 className="ct">Phương thức thanh toán</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {PAYMENT_METHODS.map((m, i) => {
                const on = i === selectedPay;
                return (
                  <button
                    key={m.short}
                    type="button"
                    onClick={() => setSelectedPay(i)}
                    aria-pressed={on}
                    style={{
                      display: 'flex',
                      gap: '14px',
                      alignItems: 'center',
                      textAlign: 'left',
                      padding: '16px 18px',
                      borderRadius: '14px',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      border: `1.5px solid ${on ? '#B8430F' : '#E2DFDB'}`,
                      background: on ? '#FFF6F0' : '#FFFFFF'
                    }}
                  >
                    <span style={{ flex: 'none', width: '18px', height: '18px', borderRadius: '50%', boxSizing: 'border-box', border: `2px solid ${on ? '#B8430F' : '#9C9893'}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: on ? '#B8430F' : 'transparent' }} />
                    </span>
                    <span style={{ flex: 'none', width: '44px', height: '44px', borderRadius: '12px', background: '#F5F5F5', color: '#3F3E43', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '13px' }}>
                      {m.short}
                    </span>
                    <span style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 700, color: '#2F2E33', fontSize: '16px' }}>{m.label}</span>
                      <span style={{ fontSize: '14px', color: '#6B6B6B' }}>{m.note}</span>
                    </span>
                  </button>
                );
              })}

              <div style={{ display: 'flex', gap: '14px', alignItems: 'center', padding: '16px 18px', borderRadius: '14px', border: '1.5px dashed #D6D3CF', color: '#6B6B6B' }}>
                <span style={{ flex: 'none', width: '18px', height: '18px', borderRadius: '50%', border: '2px solid #D6D3CF', boxSizing: 'border-box' }} />
                <span>Thẻ tín dụng quốc tế · <em>sắp có</em></span>
              </div>
            </div>
            <p style={{ margin: '16px 0 0', padding: '12px 16px', borderRadius: '12px', background: '#FFF4DB', color: '#6B4500', fontSize: '14px' }}>
              Môi trường thử: dùng tài khoản thử của cổng thanh toán, không trừ tiền thật.
            </p>
          </section>

          <div>
            <label className="card" style={{ padding: '20px 24px', display: 'flex', gap: '14px', alignItems: 'flex-start', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.agreed_terms}
                onChange={handleFieldChange('agreed_terms')}
                style={{ width: '22px', height: '22px', margin: '2px 0 0', accentColor: '#B8430F', flex: 'none' }}
              />
              <span style={{ fontSize: '15px' }}>
                Tôi đã đọc và đồng ý với{' '}
                <a href={rulesPdfUrl} target="_blank" rel="noreferrer">
                  Quy tắc bảo hiểm ({company.policy_rules_version || 'QT-XM-2027.1'})
                </a>{' '}
                và <a href="#">Chính sách xử lý dữ liệu cá nhân</a>. Thông tin đã khai là đúng.
              </span>
            </label>
            {fieldErrors.agreed_terms && <span style={errStyle}>{fieldErrors.agreed_terms}</span>}
          </div>
        </form>

        <aside className="card" style={{ flex: '1 1 340px', minWidth: 0, padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '18px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>Đơn hàng</h2>
            <span style={{ padding: '3px 10px', borderRadius: '999px', background: badgeBg, color: badgeColor, fontSize: '13px', fontWeight: 600 }}>
              {badgeText}
            </span>
          </div>
          <p style={{ margin: '4px 0 16px', fontSize: '14px', color: '#6B6B6B' }}>
            {createdOrder ? createdOrder.order_code : quoteInfo?.quote_code ? `Báo giá ${quoteInfo.quote_code}` : 'Đơn mới · sẽ cấp mã khi xác nhận'}
          </p>
          <div style={{ padding: '14px 16px', borderRadius: '14px', background: '#FFF6F0', marginBottom: '8px' }}>
            <strong style={{ color: '#2F2E33', display: 'block' }}>Bảo hiểm TNDS chủ xe máy</strong>
            <span style={{ fontSize: '14px' }}>
              {(form.license_plate.trim() || 'Chưa cấp biển số')} · {displayYears} năm · từ {displayStartText}
            </span>
          </div>
          <div className="row">
            <span>Phí bảo hiểm</span>
            <span style={{ color: '#2F2E33' }}>{formatVnd(displayBaseFee)}</span>
          </div>
          <div className="row" style={{ borderBottom: '1px solid #ECE9E6' }}>
            <span>Thuế GTGT {displayVatRate}%</span>
            <span style={{ color: '#2F2E33' }}>{formatVnd(displayVatAmount)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', padding: '16px 0' }}>
            <span style={{ fontWeight: 700, color: '#2F2E33' }}>Tổng cộng</span>
            <strong style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '30px', color: '#B8430F' }}>{formatVnd(displayTotal)}</strong>
          </div>
          <p style={{ margin: '0 0 16px', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '14px', color: isExpired ? '#A8251B' : '#3F3E43' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={isExpired ? '#A8251B' : '#B8430F'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
            {createdOrder ? (
              isExpired ? (
                <span>Đơn đã hết hạn giữ chỗ. Vui lòng tạo đơn mới.</span>
              ) : (
                <span>Đơn được giữ đến {createdOrder.expires_at_time} · còn <strong>{formatCountdown(remainingSeconds)}</strong></span>
              )
            ) : (
              <span>Đơn sẽ được giữ trong <strong>30:00</strong> sau khi xác nhận</span>
            )}
          </p>
          <button
            className="btn"
            type="submit"
            form="order-form"
            disabled={submitting}
            style={{ width: '100%', opacity: submitting ? 0.65 : 1 }}
          >
            {submitting ? 'Đang tạo đơn...' : `Thanh toán qua ${PAYMENT_METHODS[selectedPay].label}`}
          </button>
          <a href="/TinhPhi" style={{ display: 'block', textAlign: 'center', marginTop: '14px', fontSize: '15px', fontWeight: 600, textDecoration: 'none' }}>
            Quay lại sửa thông tin
          </a>
          <p style={{ margin: '20px 0 0', paddingTop: '16px', borderTop: '1px solid #ECE9E6', fontSize: '13px', color: '#6B6B6B', display: 'flex', gap: '8px' }}>
            <svg style={{ flex: 'none', marginTop: '2px' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B6B6B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            Thông tin thẻ do cổng thanh toán xử lý. Chúng tôi không lưu số thẻ hay mật khẩu của bạn.
          </p>
        </aside>
      </div>

      <Footer />
    </div>
  );
}
