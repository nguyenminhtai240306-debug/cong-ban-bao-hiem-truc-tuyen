import React from 'react';
import { useAuth } from '../../context/AuthContext';

function getInitials(name) {
  if (!name) return 'QA';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[parts.length - 1]?.[0] || '')).toUpperCase() || 'QA';
}

const ICONS = {
  dash: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  order: 'M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4',
  gcn: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 15l2 2 4-4',
  recon: 'M7 7h13l-4-4M17 17H4l4 4',
  product: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8',
  tpl: 'M4 3h16v18H4zM4 9h16M10 9v12',
  page: 'M4 4h16v12H4zM8 20h8M12 16v4',
  faq: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
  report: 'M4 20V10M10 20V4M16 20v-7M2 20h20',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  ipn: 'M22 12h-4l-3 9L9 3l-3 9H2',
  cfg: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6'
};

const GROUPS = [
  {
    title: 'Tổng quan',
    items: [{ key: 'dashboard', label: 'Dashboard', href: '/AdminDashboard', icon: ICONS.dash }]
  },
  {
    title: 'Bán hàng',
    items: [
      { key: 'donhang', label: 'Đơn hàng', href: '/AdminDonHang', icon: ICONS.order, badge: '6' },
      { key: 'gcn', label: 'Hợp đồng và GCN', href: '/AdminDonHang', icon: ICONS.gcn },
      { key: 'doisoat', label: 'Đối soát thanh toán', href: '/AdminDoiSoat', icon: ICONS.recon, badge: '1' }
    ]
  },
  {
    title: 'Sản phẩm',
    items: [
      { key: 'bieuphi', label: 'Sản phẩm và biểu phí', href: '/AdminBieuPhi', icon: ICONS.product },
      { key: 'maugcn', label: 'Mẫu giấy chứng nhận', href: '/AdminBieuPhi', icon: ICONS.tpl }
    ]
  },
  {
    title: 'Nội dung (CMS)',
    items: [
      { key: 'noidung', label: 'Trang và banner', href: '/AdminNoiDung', icon: ICONS.page },
      { key: 'faq', label: 'Câu hỏi thường gặp', href: '/AdminNoiDung', icon: ICONS.faq }
    ]
  },
  {
    title: 'Báo cáo',
    items: [{ key: 'baocao', label: 'Thống kê và báo cáo', href: '/AdminBaoCao', icon: ICONS.report }]
  },
  {
    title: 'Hệ thống',
    items: [
      { key: 'users', label: 'Người dùng, phân quyền', href: '#', icon: ICONS.users },
      { key: 'ipn', label: 'Nhật ký IPN', href: '#', icon: ICONS.ipn, badge: '2' },
      { key: 'cfg', label: 'Cấu hình', href: '#', icon: ICONS.cfg }
    ]
  }
];

export default function AdminNav({ active = 'dashboard' }) {
  const { user, logout } = useAuth();
  const displayName = user?.name || 'Phạm Quốc Anh';

  const handleLogout = async (e) => {
    e.preventDefault();
    await logout();
    window.history.pushState(null, '', '/DangNhap');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <nav
      aria-label="Menu quản trị"
      style={{
        fontFamily: 'Roboto, Arial, sans-serif',
        color: '#D6D3CF',
        background: '#2B2A2F',
        padding: '20px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '18px',
        boxSizing: 'border-box',
        minHeight: '960px'
      }}
    >
      <a
        href="/AdminDashboard"
        style={{
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
          textDecoration: 'none',
          padding: '4px 8px 14px',
          borderBottom: '1px solid #403E45'
        }}
      >
        <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#F4763F', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
        </span>
        <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.25 }}>
          <span style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, color: '#FFFFFF', fontSize: '15px' }}>ABC Admin</span>
          <span style={{ fontSize: '12px', color: '#B9B6B2' }}>Cổng bán bảo hiểm</span>
        </span>
      </a>

      {GROUPS.map((g) => (
        <div key={g.title} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ fontSize: '11.5px', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#ABA8A4', padding: '0 10px 6px' }}>
            {g.title}
          </span>
          {g.items.map((it) => {
            const on = it.key === active;
            return (
              <a
                key={it.key}
                href={it.href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  minHeight: '40px',
                  padding: '0 10px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontSize: '14px',
                  fontWeight: on ? 700 : 500,
                  color: on ? '#FFFFFF' : '#D6D3CF',
                  background: on ? '#403E45' : 'transparent'
                }}
              >
                <span style={{ display: 'inline-flex', color: on ? '#F4763F' : '#ABA8A4' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={it.icon} />
                  </svg>
                </span>
                <span style={{ flex: '1 1 auto' }}>{it.label}</span>
                {it.badge && (
                  <span style={{ minWidth: '20px', height: '20px', padding: '0 6px', boxSizing: 'border-box', borderRadius: '10px', background: '#B8430F', color: '#FFFFFF', fontSize: '11.5px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    {it.badge}
                  </span>
                )}
              </a>
            );
          })}
        </div>
      ))}

      <div style={{ marginTop: 'auto', display: 'flex', gap: '10px', alignItems: 'center', padding: '14px 8px 0', borderTop: '1px solid #403E45' }}>
        <span style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#F4763F', color: '#2B2A2F', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '13px' }}>
          {getInitials(displayName)}
        </span>
        <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.3, flex: '1 1 auto', minWidth: 0 }}>
          <span style={{ color: '#FFFFFF', fontSize: '14px', fontWeight: 600 }}>{displayName}</span>
          <span style={{ fontSize: '12px', color: '#B9B6B2' }}>Quản trị viên</span>
        </span>
        <a
          href="/DangNhap"
          onClick={handleLogout}
          title="Đăng xuất"
          style={{ color: '#B9B6B2', fontSize: '12px', textDecoration: 'none', fontWeight: 500, whiteSpace: 'nowrap' }}
        >
          Thoát
        </a>
      </div>
    </nav>
  );
}
