import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCompany } from '../../context/CompanyContext';

const NAV_ITEMS = [
  { key: 'home', label: 'Trang chủ', href: '/TrangChu' },
  { key: 'xe', label: 'Bảo hiểm xe máy', href: '/TinhPhi' },
  { key: 'dulich', label: 'Bảo hiểm du lịch', href: '/TinhPhi?product=travel' },
  { key: 'tracuu', label: 'Tra cứu GCN', href: '/TraCuu' },
  { key: 'taikhoan', label: 'Hợp đồng của tôi', href: '/TaiKhoan' }
];

export default function Header({ active = 'home', locked = false }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { company } = useCompany();

  const blockIfLocked = (e) => {
    if (locked) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const lockedProps = locked
    ? {
        onClick: blockIfLocked,
        'aria-disabled': 'true',
        'data-nav-locked': 'true',
        title: 'Đang trong quá trình thanh toán — vui lòng hoàn tất hoặc hủy giao dịch trước'
      }
    : {};

  const lockedStyle = locked ? { opacity: 0.5, cursor: 'not-allowed' } : {};

  const handleLogout = async (e) => {
    e.preventDefault();
    if (locked) return;
    await logout();
    window.history.pushState(null, '', '/TrangChu');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <header style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', background: '#FFFFFF', borderBottom: '1px solid #ECE9E6' }}>
      <div style={{ background: '#F5F5F5', fontSize: '13px', lineHeight: 1.4 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '8px 24px', boxSizing: 'border-box', display: 'flex', flexWrap: 'wrap', gap: '6px 24px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 20px', alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#B8430F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
              </svg>
              Hotline <strong style={{ color: '#B8430F' }}>{company.hotline}</strong> (24/7)
            </span>
            <span style={{ color: '#6B6B6B' }}>Bản thử nghiệm: không thu tiền thật</span>
          </div>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <a href="/TraCuu" {...lockedProps} style={{ color: '#3F3E43', textDecoration: 'none', fontWeight: 500, ...lockedStyle }}>Tra cứu GCN</a>
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <a href="/AdminDashboard" {...lockedProps} style={{ color: '#B8430F', textDecoration: 'none', fontWeight: 600, ...lockedStyle }}>Quản trị</a>
                )}
                <a href="/TaiKhoan" {...lockedProps} style={{ color: '#2F2E33', textDecoration: 'none', fontWeight: 600, ...lockedStyle }}>{user.name}</a>
                <a href="/TrangChu" {...lockedProps} onClick={handleLogout} style={{ color: '#3F3E43', textDecoration: 'none', fontWeight: 500, ...lockedStyle }}>Đăng xuất</a>
              </>
            ) : (
              <a href="/DangNhap" {...lockedProps} style={{ color: '#3F3E43', textDecoration: 'none', fontWeight: 500, ...lockedStyle }}>Đăng nhập</a>
            )}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '14px 24px', boxSizing: 'border-box', display: 'flex', flexWrap: 'wrap', gap: '12px 32px', alignItems: 'center', justifyContent: 'space-between' }}>
        <a href="/TrangChu" {...lockedProps} style={{ display: 'flex', gap: '12px', alignItems: 'center', textDecoration: 'none', ...(locked ? { cursor: 'not-allowed' } : {}) }}>
          <span style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#F4763F', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
            <span style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '18px', color: '#2F2E33', letterSpacing: '0.02em' }}>{company.short_name}</span>
            <span style={{ fontSize: '12px', color: '#6B6B6B' }}>Mua bảo hiểm trực tuyến</span>
          </span>
        </a>

        <nav aria-label="Điều hướng chính" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', flex: '1 1 auto', justifyContent: 'center' }}>
          {NAV_ITEMS.map((item) => {
            const isActive = item.key === active;
            return (
              <a
                key={item.key}
                href={item.href}
                {...lockedProps}
                style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '15px',
                  textDecoration: 'none',
                  color: isActive ? '#B8430F' : '#3F3E43',
                  background: isActive ? '#FFF1E9' : 'transparent',
                  ...lockedStyle
                }}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <a
          href="/TinhPhi"
          {...lockedProps}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            minHeight: '44px',
            padding: '0 22px',
            borderRadius: '999px',
            background: '#B8430F',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: '15px',
            textDecoration: 'none',
            ...lockedStyle
          }}
        >
          Mua ngay
        </a>
      </div>
    </header>
  );
}
