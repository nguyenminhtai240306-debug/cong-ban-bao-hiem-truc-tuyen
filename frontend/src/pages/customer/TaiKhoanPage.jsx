import React, { useEffect, useState } from 'react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { useAuth } from '../../context/AuthContext';
import {
  getNotificationSettingsApi,
  sendPhoneOtpApi,
  updateNotificationSettingsApi,
  updatePasswordApi,
  updateProfileApi,
  verifyPhoneOtpApi
} from '../../services/authService';
import { getMyContractsApi, getMyOrdersApi } from '../../services/orderService';
import { initiatePaymentApi } from '../../services/paymentService';
import { downloadCertificatePdfApi } from '../../services/certificateService';

const VN_PHONE_REGEX = /^(03[2-9]|05[2689]|07[06-9]|08[1-9]|09[0-9])\d{7}$/;

function normalizePhoneInput(raw) {
  let cleaned = (raw || '').replace(/[\s.\-()]/g, '');
  if (cleaned.startsWith('+84')) cleaned = `0${cleaned.slice(3)}`;
  else if (cleaned.startsWith('84') && cleaned.length === 11) cleaned = `0${cleaned.slice(2)}`;
  return cleaned;
}

function getInitials(name) {
  if (!name) return 'KH';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[parts.length - 1]?.[0] || '')).toUpperCase() || 'KH';
}

function formatVnd(amount) {
  return `${Number(amount || 0).toLocaleString('vi-VN')} đ`;
}

function getInitialTab() {
  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab');
  if (['contracts', 'orders', 'profile', 'notifications'].includes(tab)) {
    return tab;
  }
  return 'contracts';
}

const BIKE_ICON =
  'M5.5 20.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM18.5 20.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5.5 17h6l3-6h-4M15 6h3l2.2 7M9 11h3';
const PLANE_ICON =
  'M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z';

const CONTRACT_CHIP_STYLE = {
  active: { bg: '#E6F4EC', color: '#17663A' },
  expiring: { bg: '#FFF4DB', color: '#6B4500' },
  upcoming: { bg: '#E7EFFA', color: '#1D4F91' },
  expired: { bg: '#EFEDEA', color: '#57555A' }
};

const ORDER_STATUS_META = {
  pending: { label: 'Chờ thanh toán', bg: '#FFF4DB', color: '#6B4500' },
  paid: { label: 'Đã thanh toán', bg: '#E6F4EC', color: '#17663A' },
  failed: { label: 'Thanh toán thất bại', bg: '#FDECEC', color: '#991B1B' },
  expired: { label: 'Hết hạn (quá 30 phút)', bg: '#EFEDEA', color: '#57555A' }
};

const DEFAULT_NOTIF = {
  email_certificate: true,
  email_order_status: true,
  email_expiry_reminder: true,
  reminder_days_before: 7,
  otp_security_alert: true,
  email_promotions: false
};

export default function TaiKhoanPage({ navigate }) {
  const { user, logout, updateUserState } = useAuth();
  const displayName = user?.name || 'Lê Minh Khoa';
  const displayEmail = user?.email || 'minhkhoa@example.com';

  const [activeTab, setActiveTab] = useState(getInitialTab);

  // Tab 1: Hop dong cua toi (du lieu that tu GET /api/my/contracts)
  const [contractFilter, setContractFilter] = useState('all');
  const [contracts, setContracts] = useState([]);
  const [contractCounts, setContractCounts] = useState({ all: 0, active: 0, upcoming: 0, expired: 0 });
  const [expiringSoonContract, setExpiringSoonContract] = useState(null);
  const [contractsLoading, setContractsLoading] = useState(false);
  const [contractsError, setContractsError] = useState('');
  const [downloadingCert, setDownloadingCert] = useState('');

  // Tab 2: Don hang
  const [orders, setOrders] = useState([]);
  const [orderCounts, setOrderCounts] = useState({ all: 0, pending: 0, paid: 0, failed: 0, expired: 0 });
  const [orderFilter, setOrderFilter] = useState('');
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [payingCode, setPayingCode] = useState('');

  // Tab 3: Thong tin ca nhan + OTP + Doi mat khau
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || ''
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [profileFieldErrors, setProfileFieldErrors] = useState({});

  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpMessage, setOtpMessage] = useState('');
  const [otpDebugCode, setOtpDebugCode] = useState('');
  const [otpError, setOtpError] = useState('');

  const [pwForm, setPwForm] = useState({
    current_password: '',
    password: '',
    password_confirmation: ''
  });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [pwFieldErrors, setPwFieldErrors] = useState({});

  // Tab 4: Cai dat thong bao
  const [notifSettings, setNotifSettings] = useState(
    user?.notification_settings ? { ...DEFAULT_NOTIF, ...user.notification_settings } : DEFAULT_NOTIF
  );
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifSaving, setNotifSaving] = useState(false);
  const [notifMsg, setNotifMsg] = useState('');
  const [notifErr, setNotifErr] = useState('');

  // Dong bo form profile khi user thay doi
  useEffect(() => {
    if (!user) return;
    setProfileForm({
      name: user.name || '',
      phone: user.phone || '',
      address: user.address || ''
    });
    if (user.notification_settings) {
      setNotifSettings({ ...DEFAULT_NOTIF, ...user.notification_settings });
    }
  }, [user]);

  // Dem nguoc cooldown OTP
  useEffect(() => {
    if (otpCooldown <= 0) return undefined;
    const id = setInterval(() => {
      setOtpCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [otpCooldown]);

  // Tai danh sach hop dong that khi mo tab Hop dong cua toi hoac doi bo loc
  useEffect(() => {
    if (activeTab !== 'contracts') return;
    let cancelled = false;

    async function loadContracts() {
      setContractsLoading(true);
      setContractsError('');
      try {
        const res = await getMyContractsApi(contractFilter === 'all' ? '' : contractFilter);
        if (!cancelled) {
          setContracts(res.contracts || []);
          setContractCounts(res.counts || { all: 0, active: 0, upcoming: 0, expired: 0 });
          setExpiringSoonContract(res.expiring_soon || null);
        }
      } catch (err) {
        if (!cancelled) {
          setContractsError(err.response?.data?.message || 'Không thể tải danh sách hợp đồng.');
        }
      } finally {
        if (!cancelled) setContractsLoading(false);
      }
    }

    loadContracts();
    return () => {
      cancelled = true;
    };
  }, [activeTab, contractFilter]);

  const handleDownloadContractPdf = async (certNumber) => {
    if (!certNumber) return;
    setDownloadingCert(certNumber);
    setContractsError('');
    try {
      await downloadCertificatePdfApi(certNumber);
    } catch (err) {
      setContractsError(err.response?.data?.message || 'Không thể tải file PDF giấy chứng nhận.');
    } finally {
      setDownloadingCert('');
    }
  };

  // Tai danh sach don hang khi mo tab Don hang hoac doi bo loc
  useEffect(() => {
    if (activeTab !== 'orders') return;
    let cancelled = false;

    async function loadOrders() {
      setOrdersLoading(true);
      setOrdersError('');
      try {
        const res = await getMyOrdersApi(orderFilter);
        if (!cancelled) {
          setOrders(res.orders || []);
          setOrderCounts(res.counts || { all: 0, pending: 0, paid: 0, failed: 0, expired: 0 });
        }
      } catch (err) {
        if (!cancelled) {
          setOrdersError(err.response?.data?.message || 'Không thể tải danh sách đơn hàng.');
        }
      } finally {
        if (!cancelled) setOrdersLoading(false);
      }
    }

    loadOrders();
    return () => {
      cancelled = true;
    };
  }, [activeTab, orderFilter]);

  // Tai cai dat thong bao moi nhat khi mo tab Cai dat thong bao
  useEffect(() => {
    if (activeTab !== 'notifications') return;
    let cancelled = false;

    async function loadNotif() {
      setNotifLoading(true);
      setNotifErr('');
      try {
        const res = await getNotificationSettingsApi();
        if (!cancelled && res.notification_settings) {
          setNotifSettings({ ...DEFAULT_NOTIF, ...res.notification_settings });
        }
      } catch (err) {
        if (!cancelled) {
          setNotifErr(err.response?.data?.message || 'Không thể tải cài đặt thông báo.');
        }
      } finally {
        if (!cancelled) setNotifLoading(false);
      }
    }

    loadNotif();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  const switchTab = (tab, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setActiveTab(tab);
    const target = tab === 'contracts' ? '/TaiKhoan' : `/TaiKhoan?tab=${tab}`;
    window.history.replaceState(null, '', target);
  };

  useEffect(() => {
    const syncFromUrl = () => setActiveTab(getInitialTab());
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  const handleLogout = async (e) => {
    e.preventDefault();
    await logout();
    if (navigate) {
      navigate('/TrangChu', { replace: true });
    } else {
      window.location.href = '/TrangChu';
    }
  };

  const handlePayOrder = async (orderCode) => {
    setPayingCode(orderCode);
    setOrdersError('');
    try {
      const payment = await initiatePaymentApi(orderCode);
      if (payment?.pay_url) {
        if (payment.pay_url.startsWith('/') && navigate) {
          navigate(payment.pay_url);
        } else {
          window.location.href = payment.pay_url;
        }
      }
    } catch (err) {
      setOrdersError(err.response?.data?.message || 'Không thể khởi tạo thanh toán cho đơn hàng này.');
    } finally {
      setPayingCode('');
    }
  };

  // Xac thuc OTP trong Thong tin ca nhan
  const normalizedPhone = normalizePhoneInput(profileForm.phone);
  const isPhoneVerified =
    Boolean(user?.phone_verified) && Boolean(normalizedPhone) && user?.phone === normalizedPhone;

  const handleSendOtp = async () => {
    setOtpError('');
    setOtpMessage('');
    setOtpDebugCode('');

    if (!VN_PHONE_REGEX.test(normalizedPhone)) {
      setOtpError('Số điện thoại không đúng đầu số nhà mạng Việt Nam (10 số).');
      return;
    }

    setOtpSending(true);
    try {
      const res = await sendPhoneOtpApi(normalizedPhone);
      setOtpSent(true);
      setOtpCode('');
      setOtpCooldown(res.resend_cooldown_seconds || 30);
      setOtpMessage(res.message || 'Đã gửi mã OTP 6 số.');
      if (res.debug_otp) setOtpDebugCode(res.debug_otp);
    } catch (err) {
      const data = err.response?.data;
      if (err.response?.status === 429 && data?.retry_after_seconds) {
        setOtpCooldown(data.retry_after_seconds);
      }
      setOtpError(data?.errors?.phone?.[0] || data?.message || 'Không thể gửi mã OTP.');
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpError('');
    setOtpMessage('');
    const trimmed = otpCode.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setOtpError('Mã OTP phải gồm đúng 6 chữ số.');
      return;
    }

    setOtpVerifying(true);
    try {
      const res = await verifyPhoneOtpApi(normalizedPhone, trimmed);
      if (res.user) updateUserState(res.user);
      setOtpSent(false);
      setOtpCode('');
      setOtpDebugCode('');
      setOtpMessage('Đã xác thực và lưu số điện thoại thành công.');
    } catch (err) {
      const data = err.response?.data;
      setOtpError(data?.errors?.code?.[0] || data?.message || 'Mã OTP không chính xác.');
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    setProfileFieldErrors({});

    const nextErrors = {};
    if (!profileForm.name.trim() || profileForm.name.trim().length < 2) {
      nextErrors.name = 'Họ và tên cần ít nhất 2 ký tự.';
    }
    if (profileForm.phone.trim() && !VN_PHONE_REGEX.test(normalizedPhone)) {
      nextErrors.phone = 'Số điện thoại không đúng đầu số nhà mạng Việt Nam (10 số).';
    }
    if (profileForm.address.trim() && profileForm.address.trim().length < 5) {
      nextErrors.address = 'Địa chỉ cần ít nhất 5 ký tự.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setProfileFieldErrors(nextErrors);
      return;
    }

    setProfileSaving(true);
    try {
      const res = await updateProfileApi({
        name: profileForm.name.trim(),
        phone: normalizedPhone || null,
        address: profileForm.address.trim() || null
      });
      if (res.user) updateUserState(res.user);
      setProfileMsg(res.message || 'Đã lưu thông tin cá nhân.');
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        const mapped = {};
        Object.keys(data.errors).forEach((k) => {
          mapped[k] = data.errors[k][0];
        });
        setProfileFieldErrors(mapped);
      }
      setProfileErr(data?.message || 'Không thể lưu thông tin cá nhân.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    setPwFieldErrors({});

    const nextErrors = {};
    if (!pwForm.current_password) nextErrors.current_password = 'Vui lòng nhập mật khẩu hiện tại.';
    if (!pwForm.password || pwForm.password.length < 8) nextErrors.password = 'Mật khẩu mới cần ít nhất 8 ký tự.';
    if (pwForm.password !== pwForm.password_confirmation) {
      nextErrors.password_confirmation = 'Xác nhận mật khẩu mới không khớp.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setPwFieldErrors(nextErrors);
      return;
    }

    setPwSaving(true);
    try {
      const res = await updatePasswordApi(pwForm);
      setPwMsg(res.message || 'Đổi mật khẩu thành công.');
      setPwForm({ current_password: '', password: '', password_confirmation: '' });
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        const mapped = {};
        Object.keys(data.errors).forEach((k) => {
          mapped[k] = data.errors[k][0];
        });
        setPwFieldErrors(mapped);
      }
      setPwErr(data?.message || 'Không thể đổi mật khẩu.');
    } finally {
      setPwSaving(false);
    }
  };

  const handleSaveNotifications = async (e) => {
    e.preventDefault();
    setNotifMsg('');
    setNotifErr('');
    setNotifSaving(true);
    try {
      const res = await updateNotificationSettingsApi(notifSettings);
      if (res.user) updateUserState(res.user);
      if (res.notification_settings) {
        setNotifSettings({ ...DEFAULT_NOTIF, ...res.notification_settings });
      }
      setNotifMsg(res.message || 'Đã lưu cài đặt thông báo.');
    } catch (err) {
      setNotifErr(err.response?.data?.message || 'Không thể lưu cài đặt thông báo.');
    } finally {
      setNotifSaving(false);
    }
  };

  const navItemStyle = (tabKey) =>
    activeTab === tabKey
      ? { background: '#FFF1E9', color: '#B8430F', fontWeight: 700 }
      : undefined;

  const filterBtnStyle = (isSelected) => ({
    minHeight: '40px',
    padding: '0 16px',
    borderRadius: '999px',
    border: isSelected ? '1.5px solid #2F2E33' : '1px solid #D6D3CF',
    background: isSelected ? '#2F2E33' : '#FFFFFF',
    color: isSelected ? '#FFFFFF' : '#3F3E43',
    fontFamily: 'inherit',
    fontWeight: 600,
    cursor: 'pointer'
  });

  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '16px', lineHeight: 1.6, background: '#F5F5F5' }}>
      <Header active="taikhoan" />

      <div className="wrap" style={{ paddingTop: '36px', paddingBottom: '64px', display: 'flex', flexWrap: 'wrap', gap: '28px', alignItems: 'flex-start' }}>
        <aside className="card" style={{ flex: '1 1 260px', minWidth: 0, padding: '20px' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '4px 6px 18px', borderBottom: '1px solid #ECE9E6', marginBottom: '12px' }}>
            <span style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#F4763F', color: '#2F2E33', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800 }}>
              {getInitials(displayName)}
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.35, minWidth: 0 }}>
              <strong style={{ color: '#2F2E33', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayName}</strong>
              <span style={{ fontSize: '13px', color: '#6B6B6B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayEmail}</span>
            </span>
          </div>
          <nav aria-label="Tài khoản" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <button type="button" className="mi" aria-current={activeTab === 'contracts' ? 'page' : undefined} style={navItemStyle('contracts')} onClick={(e) => switchTab('contracts', e)}>Hợp đồng của tôi</button>
            <button type="button" className="mi" aria-current={activeTab === 'orders' ? 'page' : undefined} style={navItemStyle('orders')} onClick={(e) => switchTab('orders', e)}>Đơn hàng</button>
            <button type="button" className="mi" aria-current={activeTab === 'profile' ? 'page' : undefined} style={navItemStyle('profile')} onClick={(e) => switchTab('profile', e)}>Thông tin cá nhân</button>
            <button type="button" className="mi" aria-current={activeTab === 'notifications' ? 'page' : undefined} style={navItemStyle('notifications')} onClick={(e) => switchTab('notifications', e)}>Cài đặt thông báo</button>
            <a className="mi" href="/TrangChu" onClick={handleLogout}>Đăng xuất</a>
          </nav>
        </aside>

        <main style={{ flex: '999 1 600px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {activeTab === 'contracts' && (
            <>
              <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '30px', color: '#2F2E33', margin: 0 }}>
                Hợp đồng của tôi
              </h1>

              {expiringSoonContract && (
                <section style={{ display: 'flex', flexWrap: 'wrap', gap: '16px 24px', alignItems: 'center', padding: '22px 24px', borderRadius: '18px', background: '#FFF1E9', border: '1.5px solid #F6C9B3' }}>
                  <span style={{ flex: 'none', width: '48px', height: '48px', borderRadius: '14px', background: '#F4763F', color: '#2F2E33', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                      <path d="M21 3v5h-5" />
                    </svg>
                  </span>
                  <div style={{ flex: '1 1 320px' }}>
                    <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '17px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>
                      {expiringSoonContract.title} ({expiringSoonContract.certificate_number}) sắp hết hạn
                    </h2>
                    <p style={{ margin: '2px 0 0', fontSize: '15px' }}>
                      Hết hạn ngày {expiringSoonContract.end_date_formatted} ({expiringSoonContract.validity_label}). Bạn có thể mua nối tiếp theo biểu phí hiện hành.
                    </p>
                  </div>
                  <a
                    className="btn"
                    href={expiringSoonContract.product_type === 'travel' ? '/TinhPhi?product=travel' : '/TinhPhi'}
                  >
                    Mua tái tục
                  </a>
                </section>
              )}

              <div role="group" aria-label="Lọc theo trạng thái" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button type="button" style={filterBtnStyle(contractFilter === 'all')} onClick={() => setContractFilter('all')}>Tất cả ({contractCounts.all})</button>
                <button type="button" style={filterBtnStyle(contractFilter === 'active')} onClick={() => setContractFilter('active')}>Còn hiệu lực ({contractCounts.active})</button>
                <button type="button" style={filterBtnStyle(contractFilter === 'upcoming')} onClick={() => setContractFilter('upcoming')}>Chờ hiệu lực ({contractCounts.upcoming})</button>
                <button type="button" style={filterBtnStyle(contractFilter === 'expired')} onClick={() => setContractFilter('expired')}>Hết hạn ({contractCounts.expired})</button>
              </div>

              {contractsError && <div className="tk-banner-err">{contractsError}</div>}

              {contractsLoading ? (
                <div className="card" style={{ padding: '28px', textAlign: 'center', color: '#6B6B6B' }}>
                  Đang tải danh sách hợp đồng...
                </div>
              ) : contracts.length === 0 ? (
                <div className="card" style={{ padding: '32px 24px', textAlign: 'center' }}>
                  <p style={{ margin: '0 0 8px', color: '#2F2E33', fontWeight: 600 }}>
                    {contractFilter === 'all'
                      ? 'Bạn chưa có hợp đồng nào được cấp Giấy chứng nhận.'
                      : 'Không có hợp đồng nào ở trạng thái này.'}
                  </p>
                  <p style={{ margin: '0 0 18px', fontSize: '14px', color: '#6B6B6B' }}>
                    Hợp đồng sẽ tự động xuất hiện tại đây sau khi đơn hàng thanh toán thành công và được cấp Số GCN.
                  </p>
                  <a className="btn" href="/TinhPhi">Tính phí & mua bảo hiểm ngay</a>
                </div>
              ) : (
                contracts.map((c) => {
                  const chipStyle = c.expiring_soon
                    ? CONTRACT_CHIP_STYLE.expiring
                    : CONTRACT_CHIP_STYLE[c.validity_key] || CONTRACT_CHIP_STYLE.active;
                  const iconPath = c.product_type === 'travel' ? PLANE_ICON : BIKE_ICON;
                  return (
                    <article key={c.certificate_number} className="card" style={{ padding: '22px 24px', display: 'flex', flexWrap: 'wrap', gap: '16px 24px', alignItems: 'center' }}>
                      <span style={{ flex: 'none', width: '52px', height: '52px', borderRadius: '14px', background: '#FFF1E9', color: '#B8430F', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d={iconPath} />
                        </svg>
                      </span>
                      <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 12px', alignItems: 'center' }}>
                          <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '17px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>{c.title}</h2>
                          <span className="chip" style={{ background: chipStyle.bg, color: chipStyle.color }}>{c.validity_label}</span>
                        </div>
                        <p style={{ margin: '2px 0 0', fontSize: '15px' }}>{c.object_summary}</p>
                      </div>
                      <dl style={{ flex: '1 1 300px', margin: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px 20px' }}>
                        <div>
                          <dt className="k">Số GCN</dt>
                          <dd className="v">{c.certificate_number}</dd>
                        </div>
                        <div>
                          <dt className="k">Hiệu lực</dt>
                          <dd className="v">{c.period}</dd>
                        </div>
                      </dl>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        <button
                          type="button"
                          className="btn-o"
                          disabled={downloadingCert === c.certificate_number}
                          onClick={() => handleDownloadContractPdf(c.certificate_number)}
                        >
                          {downloadingCert === c.certificate_number ? 'Đang tải...' : 'Tải GCN (PDF)'}
                        </button>
                        <a className="btn-o" href={`/KetQua?order=${encodeURIComponent(c.order_code)}`} style={{ borderColor: '#D6D3CF', color: '#3F3E43' }}>
                          Xem QR
                        </a>
                        {c.expiring_soon && (
                          <a className="btn" href={c.product_type === 'travel' ? '/TinhPhi?product=travel' : '/TinhPhi'}>Tái tục</a>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </>
          )}

          {activeTab === 'orders' && (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '30px', color: '#2F2E33', margin: 0 }}>
                  Đơn hàng của tôi
                </h1>
                <a className="btn" href="/TinhPhi">Mua bảo hiểm mới</a>
              </div>

              <div role="group" aria-label="Lọc đơn hàng" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button type="button" style={filterBtnStyle(orderFilter === '')} onClick={() => setOrderFilter('')}>Tất cả ({orderCounts.all})</button>
                <button type="button" style={filterBtnStyle(orderFilter === 'pending')} onClick={() => setOrderFilter('pending')}>Chờ thanh toán ({orderCounts.pending})</button>
                <button type="button" style={filterBtnStyle(orderFilter === 'paid')} onClick={() => setOrderFilter('paid')}>Đã thanh toán ({orderCounts.paid})</button>
                <button type="button" style={filterBtnStyle(orderFilter === 'failed')} onClick={() => setOrderFilter('failed')}>Thất bại ({orderCounts.failed})</button>
                <button type="button" style={filterBtnStyle(orderFilter === 'expired')} onClick={() => setOrderFilter('expired')}>Hết hạn ({orderCounts.expired})</button>
              </div>

              {ordersError && <div className="tk-banner-err">{ordersError}</div>}

              {ordersLoading ? (
                <div className="card" style={{ padding: '28px', textAlign: 'center', color: '#6B6B6B' }}>
                  Đang tải danh sách đơn hàng...
                </div>
              ) : orders.length === 0 ? (
                <div className="card" style={{ padding: '32px 24px', textAlign: 'center' }}>
                  <p style={{ margin: '0 0 14px', color: '#57555A' }}>Chưa có đơn hàng nào ở trạng thái này.</p>
                  <a className="btn" href="/TinhPhi">Tính phí & đặt mua ngay</a>
                </div>
              ) : (
                orders.map((order) => {
                  const st = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
                  const minsLeft = Math.ceil((order.remaining_seconds || 0) / 60);
                  return (
                    <article key={order.order_code} className="card" style={{ padding: '22px 24px', display: 'flex', flexWrap: 'wrap', gap: '16px 24px', alignItems: 'center' }}>
                      <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 12px', alignItems: 'center' }}>
                          <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '17px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>
                            {order.order_code}
                          </h2>
                          <span className="chip" style={{ background: st.bg, color: st.color }}>{st.label}</span>
                        </div>
                        <p style={{ margin: '4px 0 0', fontSize: '15px' }}>
                          {order.product_type === 'travel'
                            ? `Du lịch ${order.destination || 'trong nước'} · ${order.travel_package_name || 'Gói du lịch'} (${order.travelers_count || 1} người · ${order.trip_days || 1} ngày)`
                            : `Xe ${order.license_plate || 'CHƯA CẤP'} · ${order.vehicle_type_name} (${order.years} năm)`}
                        </p>
                        {order.is_payable && minsLeft > 0 && (
                          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#B8430F', fontWeight: 600 }}>
                            Còn khoảng {minsLeft} phút để hoàn tất thanh toán (hết hạn lúc {order.expires_at_time}).
                          </p>
                        )}
                      </div>

                      <dl style={{ flex: '1 1 280px', margin: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px 20px' }}>
                        <div>
                          <dt className="k">Tổng phí</dt>
                          <dd className="v" style={{ color: '#B8430F', fontWeight: 700 }}>{formatVnd(order.total_amount)}</dd>
                        </div>
                        <div>
                          <dt className="k">{order.certificate_number ? 'Số GCN' : 'Hiệu lực dự kiến'}</dt>
                          <dd className="v">{order.certificate_number || `${order.start_date_formatted} – ${order.end_date_formatted}`}</dd>
                        </div>
                      </dl>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        {order.status === 'paid' && (
                          <a className="btn-o" href={`/KetQua?order=${encodeURIComponent(order.order_code)}`}>Xem GCN</a>
                        )}
                        {order.is_payable && (
                          <button
                            type="button"
                            className="btn"
                            disabled={payingCode === order.order_code}
                            onClick={() => handlePayOrder(order.order_code)}
                          >
                            {payingCode === order.order_code
                              ? 'Đang chuyển...'
                              : order.status === 'failed'
                                ? 'Thanh toán lại'
                                : 'Thanh toán ngay'}
                          </button>
                        )}
                        {order.status === 'expired' && (
                          <a className="btn-o" href="/TinhPhi">Đặt mua lại</a>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </>
          )}

          {activeTab === 'profile' && (
            <>
              <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '30px', color: '#2F2E33', margin: 0 }}>
                Thông tin cá nhân
              </h1>

              <form className="card" onSubmit={handleSaveProfile} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '18px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>
                    Hồ sơ chủ tài khoản
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#6B6B6B' }}>
                    Số điện thoại đã xác thực và địa chỉ lưu tại đây sẽ tự động điền sẵn mỗi khi bạn đặt mua bảo hiểm.
                  </p>
                </div>

                {profileMsg && <div className="tk-banner-ok">{profileMsg}</div>}
                {profileErr && <div className="tk-banner-err">{profileErr}</div>}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                  <div>
                    <label className="tk-label" htmlFor="tk-name">Họ và tên</label>
                    <input
                      id="tk-name"
                      className="tk-inp"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                    />
                    {profileFieldErrors.name && <span className="tk-err">{profileFieldErrors.name}</span>}
                  </div>
                  <div>
                    <label className="tk-label" htmlFor="tk-email">Email đăng nhập</label>
                    <input id="tk-email" className="tk-inp" value={displayEmail} disabled />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', gap: '8px' }}>
                    <label className="tk-label" htmlFor="tk-phone" style={{ marginBottom: 0 }}>Số điện thoại</label>
                    {isPhoneVerified ? (
                      <span className="chip" style={{ background: '#E6F4EC', color: '#17663A' }}>✓ Đã xác thực OTP</span>
                    ) : (
                      <span className="chip" style={{ background: '#FFF4DB', color: '#6B4500' }}>Chưa xác thực OTP</span>
                    )}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <input
                      id="tk-phone"
                      className="tk-inp"
                      style={{ flex: '1 1 220px' }}
                      placeholder="VD: 0912345678"
                      value={profileForm.phone}
                      onChange={(e) => {
                        setProfileForm((p) => ({ ...p, phone: e.target.value }));
                        setOtpSent(false);
                        setOtpError('');
                        setOtpMessage('');
                      }}
                    />
                    {!isPhoneVerified && (
                      <button
                        type="button"
                        className="btn-o"
                        disabled={otpSending || otpCooldown > 0}
                        onClick={handleSendOtp}
                      >
                        {otpSending
                          ? 'Đang gửi...'
                          : otpCooldown > 0
                            ? `Gửi lại (${otpCooldown}s)`
                            : 'Gửi mã OTP'}
                      </button>
                    )}
                  </div>
                  {profileFieldErrors.phone && <span className="tk-err">{profileFieldErrors.phone}</span>}
                  {otpError && <span className="tk-err">{otpError}</span>}
                  {otpMessage && (
                    <span style={{ display: 'block', marginTop: '6px', fontSize: '13px', color: '#17663A', fontWeight: 600 }}>
                      {otpMessage}
                    </span>
                  )}

                  {otpSent && !isPhoneVerified && (
                    <div style={{ marginTop: '12px', padding: '14px 16px', borderRadius: '12px', background: '#FFF8F4', border: '1px solid #F6C9B3', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                        <input
                          className="tk-inp"
                          style={{ flex: '1 1 180px', maxWidth: '240px', letterSpacing: '0.2em', fontWeight: 700 }}
                          maxLength={6}
                          inputMode="numeric"
                          placeholder="Nhập 6 số OTP"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        />
                        <button type="button" className="btn" disabled={otpVerifying} onClick={handleVerifyOtp}>
                          {otpVerifying ? 'Đang kiểm tra...' : 'Xác nhận OTP'}
                        </button>
                      </div>
                      {otpDebugCode && (
                        <div style={{ fontSize: '13px', color: '#6B4500' }}>
                          Chế độ thử nghiệm (Sandbox): Mã OTP của bạn là <strong style={{ color: '#B8430F', letterSpacing: '0.1em' }}>{otpDebugCode}</strong> (cũng đã gửi vào Mailpit).
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="tk-label" htmlFor="tk-address">Địa chỉ liên hệ / ghi trên Giấy chứng nhận</label>
                  <input
                    id="tk-address"
                    className="tk-inp"
                    placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                    value={profileForm.address}
                    onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                  />
                  {profileFieldErrors.address && <span className="tk-err">{profileFieldErrors.address}</span>}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn" disabled={profileSaving}>
                    {profileSaving ? 'Đang lưu...' : 'Lưu thông tin cá nhân'}
                  </button>
                </div>
              </form>

              <form className="card" onSubmit={handleChangePassword} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '18px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>
                    Đổi mật khẩu
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#6B6B6B' }}>
                    Mật khẩu mới cần tối thiểu 8 ký tự để bảo vệ tài khoản của bạn.
                  </p>
                </div>

                {pwMsg && <div className="tk-banner-ok">{pwMsg}</div>}
                {pwErr && <div className="tk-banner-err">{pwErr}</div>}

                <div>
                  <label className="tk-label" htmlFor="tk-cur-pw">Mật khẩu hiện tại</label>
                  <input
                    id="tk-cur-pw"
                    type="password"
                    className="tk-inp"
                    value={pwForm.current_password}
                    onChange={(e) => setPwForm((p) => ({ ...p, current_password: e.target.value }))}
                  />
                  {pwFieldErrors.current_password && <span className="tk-err">{pwFieldErrors.current_password}</span>}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                  <div>
                    <label className="tk-label" htmlFor="tk-new-pw">Mật khẩu mới</label>
                    <input
                      id="tk-new-pw"
                      type="password"
                      className="tk-inp"
                      value={pwForm.password}
                      onChange={(e) => setPwForm((p) => ({ ...p, password: e.target.value }))}
                    />
                    {pwFieldErrors.password && <span className="tk-err">{pwFieldErrors.password}</span>}
                  </div>
                  <div>
                    <label className="tk-label" htmlFor="tk-confirm-pw">Nhập lại mật khẩu mới</label>
                    <input
                      id="tk-confirm-pw"
                      type="password"
                      className="tk-inp"
                      value={pwForm.password_confirmation}
                      onChange={(e) => setPwForm((p) => ({ ...p, password_confirmation: e.target.value }))}
                    />
                    {pwFieldErrors.password_confirmation && <span className="tk-err">{pwFieldErrors.password_confirmation}</span>}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn-o" disabled={pwSaving}>
                    {pwSaving ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                  </button>
                </div>
              </form>
            </>
          )}

          {activeTab === 'notifications' && (
            <>
              <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '30px', color: '#2F2E33', margin: 0 }}>
                Cài đặt thông báo
              </h1>

              <form className="card" onSubmit={handleSaveNotifications} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div>
                  <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '18px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>
                    Kênh nhận thông báo ({displayEmail})
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#6B6B6B' }}>
                    Tùy chỉnh các loại thông báo hệ thống sẽ gửi cho bạn qua email và kênh xác thực OTP.
                  </p>
                </div>

                {notifMsg && <div className="tk-banner-ok">{notifMsg}</div>}
                {notifErr && <div className="tk-banner-err">{notifErr}</div>}

                {notifLoading ? (
                  <p style={{ margin: 0, color: '#6B6B6B' }}>Đang tải cài đặt thông báo...</p>
                ) : (
                  <div>
                    <div className="tk-row">
                      <div>
                        <strong style={{ color: '#2F2E33', display: 'block' }}>Gửi Giấy chứng nhận điện tử (PDF) qua email</strong>
                        <span style={{ fontSize: '14px', color: '#6B6B6B' }}>Tự động gửi file PDF có mã QR ngay khi thanh toán thành công.</span>
                      </div>
                      <label className="tk-switch" aria-label="Gửi Giấy chứng nhận điện tử qua email">
                        <input
                          type="checkbox"
                          checked={Boolean(notifSettings.email_certificate)}
                          onChange={(e) => setNotifSettings((s) => ({ ...s, email_certificate: e.target.checked }))}
                        />
                        <span className="tk-slider" />
                      </label>
                    </div>

                    <div className="tk-row">
                      <div>
                        <strong style={{ color: '#2F2E33', display: 'block' }}>Thông báo trạng thái đơn hàng & giao dịch thanh toán</strong>
                        <span style={{ fontSize: '14px', color: '#6B6B6B' }}>Báo khi tạo đơn, thanh toán thành công/thất bại hoặc đơn sắp hết hạn giữ chỗ 30 phút.</span>
                      </div>
                      <label className="tk-switch" aria-label="Thông báo trạng thái đơn hàng">
                        <input
                          type="checkbox"
                          checked={Boolean(notifSettings.email_order_status)}
                          onChange={(e) => setNotifSettings((s) => ({ ...s, email_order_status: e.target.checked }))}
                        />
                        <span className="tk-slider" />
                      </label>
                    </div>

                    <div className="tk-row" style={{ flexWrap: 'wrap' }}>
                      <div style={{ flex: '1 1 320px' }}>
                        <strong style={{ color: '#2F2E33', display: 'block' }}>Nhắc lịch sắp hết hạn hợp đồng</strong>
                        <span style={{ fontSize: '14px', color: '#6B6B6B' }}>Gửi email nhắc tái tục trước ngày hết hiệu lực để không bị gián đoạn bảo hiểm.</span>
                        {notifSettings.email_expiry_reminder && (
                          <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                            <span style={{ fontSize: '13px', fontWeight: 600, color: '#2F2E33' }}>Nhắc trước:</span>
                            {[7, 15, 30].map((days) => (
                              <button
                                key={days}
                                type="button"
                                onClick={() => setNotifSettings((s) => ({ ...s, reminder_days_before: days }))}
                                style={{
                                  minHeight: '34px',
                                  padding: '0 14px',
                                  borderRadius: '999px',
                                  border: notifSettings.reminder_days_before === days ? '1.5px solid #B8430F' : '1px solid #D6D3CF',
                                  background: notifSettings.reminder_days_before === days ? '#FFF1E9' : '#FFFFFF',
                                  color: notifSettings.reminder_days_before === days ? '#B8430F' : '#3F3E43',
                                  fontFamily: 'inherit',
                                  fontWeight: 600,
                                  fontSize: '13px',
                                  cursor: 'pointer'
                                }}
                              >
                                {days} ngày
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <label className="tk-switch" aria-label="Nhắc lịch sắp hết hạn hợp đồng">
                        <input
                          type="checkbox"
                          checked={Boolean(notifSettings.email_expiry_reminder)}
                          onChange={(e) => setNotifSettings((s) => ({ ...s, email_expiry_reminder: e.target.checked }))}
                        />
                        <span className="tk-slider" />
                      </label>
                    </div>

                    <div className="tk-row">
                      <div>
                        <strong style={{ color: '#2F2E33', display: 'block' }}>Thông báo mã xác thực OTP & bảo mật tài khoản</strong>
                        <span style={{ fontSize: '14px', color: '#6B6B6B' }}>Nhận mã OTP xác thực SĐT và thông báo khi có thay đổi mật khẩu/hồ sơ.</span>
                      </div>
                      <label className="tk-switch" aria-label="Thông báo OTP và bảo mật">
                        <input
                          type="checkbox"
                          checked={Boolean(notifSettings.otp_security_alert)}
                          onChange={(e) => setNotifSettings((s) => ({ ...s, otp_security_alert: e.target.checked }))}
                        />
                        <span className="tk-slider" />
                      </label>
                    </div>

                    <div className="tk-row">
                      <div>
                        <strong style={{ color: '#2F2E33', display: 'block' }}>Tin tức cập nhật biểu phí & ưu đãi sản phẩm</strong>
                        <span style={{ fontSize: '14px', color: '#6B6B6B' }}>Nhận thông tin khi có quy định mới hoặc chương trình ưu đãi từ Bảo hiểm ABC.</span>
                      </div>
                      <label className="tk-switch" aria-label="Tin tức và ưu đãi">
                        <input
                          type="checkbox"
                          checked={Boolean(notifSettings.email_promotions)}
                          onChange={(e) => setNotifSettings((s) => ({ ...s, email_promotions: e.target.checked }))}
                        />
                        <span className="tk-slider" />
                      </label>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn" disabled={notifSaving || notifLoading}>
                    {notifSaving ? 'Đang lưu...' : 'Lưu cài đặt thông báo'}
                  </button>
                </div>
              </form>
            </>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}
