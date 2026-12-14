import React, { useEffect, useState } from 'react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { useAuth } from '../../context/AuthContext';

const VN_PHONE_REGEX = /^(03[2-9]|05[25689]|07[06-9]|08[1-9]|09[0-9])\d{7}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateAuthForm(mode, form) {
  const errors = {};
  const email = form.email.trim();
  const password = form.password;

  if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Địa chỉ email không đúng định dạng.';
  }

  if (mode === 'login') {
    if (!password) {
      errors.password = 'Vui lòng nhập mật khẩu.';
    }
    return errors;
  }

  if (form.name.trim().length < 2) {
    errors.name = 'Họ và tên cần ít nhất 2 ký tự.';
  }
  const phoneClean = form.phone.replace(/[\s.\-]+/g, '').trim();
  if (phoneClean && !VN_PHONE_REGEX.test(phoneClean)) {
    errors.phone = 'Số điện thoại không đúng đầu số nhà mạng Việt Nam (10 số).';
  }
  if (password.length < 8) {
    errors.password = 'Mật khẩu phải có ít nhất 8 ký tự.';
  }
  if (password !== form.password_confirmation) {
    errors.password_confirmation = 'Xác nhận mật khẩu không khớp.';
  }

  return errors;
}

export default function AuthPage({ initialMode = 'login', navigate }) {
  const { user, isAuthenticated, login, register } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: ''
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setFieldErrors({});
    setGeneralError('');
  }, [initialMode]);

  const params = new URLSearchParams(window.location.search);
  const redirectTarget = params.get('redirect');
  const reason = params.get('reason');

  useEffect(() => {
    if (isAuthenticated && user) {
      if (redirectTarget && redirectTarget.startsWith('/')) {
        if (redirectTarget.startsWith('/Admin') && user.role !== 'admin') {
          navigate('/TaiKhoan', { replace: true });
          return;
        }
        navigate(redirectTarget, { replace: true });
        return;
      }
      navigate(user.role === 'admin' ? '/AdminDashboard' : '/TaiKhoan', { replace: true });
    }
  }, [isAuthenticated, user, redirectTarget, navigate]);

  const handleChange = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (generalError) setGeneralError('');
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setGeneralError('');
    const nextPath = nextMode === 'register' ? '/DangKy' : '/DangNhap';
    const qs = window.location.search || '';
    window.history.replaceState(null, '', `${nextPath}${qs}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setGeneralError('');

    const clientErrors = validateAuthForm(mode, form);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setGeneralError('Vui lòng kiểm tra lại thông tin đã nhập.');
      return;
    }

    setSubmitting(true);

    try {
      const signedInUser =
        mode === 'login'
          ? await login({
              email: form.email,
              password: form.password
            })
          : await register({
              name: form.name,
              email: form.email,
              phone: form.phone,
              password: form.password,
              password_confirmation: form.password_confirmation
            });

      if (redirectTarget && redirectTarget.startsWith('/')) {
        if (redirectTarget.startsWith('/Admin') && signedInUser.role !== 'admin') {
          navigate('/TaiKhoan', { replace: true });
          return;
        }
        navigate(redirectTarget, { replace: true });
        return;
      }

      navigate(signedInUser.role === 'admin' ? '/AdminDashboard' : '/TaiKhoan', { replace: true });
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
        setGeneralError(res?.data?.message || 'Không thể kết nối máy chủ. Vui lòng thử lại sau.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '16px', lineHeight: 1.6, background: '#FFF6F0', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header active="taikhoan" />

      <main style={{ flex: '1 1 auto' }}>
        <div className="wrap" style={{ paddingTop: '56px', paddingBottom: '72px', display: 'flex', flexWrap: 'wrap', gap: '48px', alignItems: 'center' }}>
          <div style={{ flex: '1 1 420px', minWidth: 0 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: '999px', background: '#FFFFFF', border: '1px solid #F6C9B3', color: '#9A370B', fontSize: '14px', fontWeight: 600 }}>
              Tài khoản Bảo hiểm ABC
            </span>
            <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '38px', lineHeight: 1.2, color: '#2F2E33', margin: '18px 0 14px' }}>
              {mode === 'login' ? (
                <>Đăng nhập để quản lý <span style={{ color: '#B8430F' }}>hợp đồng của bạn</span></>
              ) : (
                <>Tạo tài khoản mua bảo hiểm <span style={{ color: '#B8430F' }}>trong 1 phút</span></>
              )}
            </h1>
            <p style={{ margin: '0 0 24px', fontSize: '17px', maxWidth: '500px' }}>
              Đăng nhập bằng email và mật khẩu để đặt mua, thanh toán trực tuyến và lưu trữ giấy chứng nhận điện tử có mã QR an toàn.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', color: '#3F3E43' }}>
              <li style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B8430F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Tải lại file PDF giấy chứng nhận bất cứ lúc nào
              </li>
              <li style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B8430F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Theo dõi trạng thái đơn hàng và hiệu lực hợp đồng
              </li>
              <li style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B8430F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Thông tin cá nhân được bảo vệ và phân quyền riêng biệt
              </li>
            </ul>
          </div>

          <div style={{ flex: '1 1 420px', maxWidth: '480px', minWidth: 0, background: '#F4763F', borderRadius: '24px', padding: '24px', boxSizing: 'border-box' }}>
            <form
              onSubmit={handleSubmit}
              className="card"
              style={{
                padding: '28px',
                border: 0,
                boxShadow: '0 16px 40px rgba(120, 40, 0, 0.18)',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}
              noValidate
            >
              <div role="tablist" aria-label="Chọn thao tác tài khoản" style={{ display: 'flex', gap: '6px', padding: '4px', borderRadius: '999px', background: '#F5F5F5' }}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={mode === 'login' ? 'seg-on' : 'seg'}
                  onClick={() => switchMode('login')}
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  className={mode === 'register' ? 'seg-on' : 'seg'}
                  onClick={() => switchMode('register')}
                >
                  Đăng ký
                </button>
              </div>

              {reason === 'auth_required' && (
                <div className="alert-info">Vui lòng đăng nhập để tiếp tục truy cập mục này.</div>
              )}

              {reason === 'admin_required' && (
                <div className="alert-info">Khu vực quản trị chỉ dành cho tài khoản Quản trị viên.</div>
              )}

              {generalError && <div className="alert-err" role="alert">{generalError}</div>}

              {mode === 'register' && (
                <label>
                  <span className="lbl">Họ và tên</span>
                  <input
                    className="in"
                    type="text"
                    autoComplete="name"
                    placeholder="Nguyễn Minh Tài"
                    value={form.name}
                    onChange={handleChange('name')}
                    required
                  />
                  {fieldErrors.name && <span className="err">{fieldErrors.name}</span>}
                </label>
              )}

              <label>
                <span className="lbl">Email</span>
                <input
                  className="in"
                  type="email"
                  autoComplete="email"
                  placeholder="tenban@example.com"
                  value={form.email}
                  onChange={handleChange('email')}
                  required
                />
                {fieldErrors.email && <span className="err">{fieldErrors.email}</span>}
              </label>

              {mode === 'register' && (
                <label>
                  <span className="lbl">Số điện thoại (không bắt buộc)</span>
                  <input
                    className="in"
                    type="tel"
                    autoComplete="tel"
                    placeholder="0912 345 678"
                    value={form.phone}
                    onChange={handleChange('phone')}
                  />
                  {fieldErrors.phone && <span className="err">{fieldErrors.phone}</span>}
                </label>
              )}

              <label>
                <span className="lbl">Mật khẩu</span>
                <input
                  className="in"
                  type="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder={mode === 'register' ? 'Tối thiểu 8 ký tự' : 'Nhập mật khẩu'}
                  value={form.password}
                  onChange={handleChange('password')}
                  required
                />
                {fieldErrors.password && <span className="err">{fieldErrors.password}</span>}
              </label>

              {mode === 'register' && (
                <label>
                  <span className="lbl">Xác nhận mật khẩu</span>
                  <input
                    className="in"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Nhập lại mật khẩu"
                    value={form.password_confirmation}
                    onChange={handleChange('password_confirmation')}
                    required
                  />
                  {fieldErrors.password_confirmation && <span className="err">{fieldErrors.password_confirmation}</span>}
                </label>
              )}

              <button className="btn" type="submit" disabled={submitting} style={{ width: '100%', marginTop: '4px' }}>
                {submitting
                  ? 'Đang xử lý...'
                  : mode === 'login'
                    ? 'Đăng nhập'
                    : 'Tạo tài khoản'}
              </button>

              <p style={{ margin: '4px 0 0', textAlign: 'center', fontSize: '14px', color: '#6B6B6B' }}>
                {mode === 'login' ? (
                  <>
                    Chưa có tài khoản?{' '}
                    <a
                      href="/DangKy"
                      onClick={(e) => {
                        e.preventDefault();
                        switchMode('register');
                      }}
                      style={{ fontWeight: 600, textDecoration: 'none' }}
                    >
                      Đăng ký ngay
                    </a>
                  </>
                ) : (
                  <>
                    Đã có tài khoản?{' '}
                    <a
                      href="/DangNhap"
                      onClick={(e) => {
                        e.preventDefault();
                        switchMode('login');
                      }}
                      style={{ fontWeight: 600, textDecoration: 'none' }}
                    >
                      Đăng nhập
                    </a>
                  </>
                )}
              </p>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
