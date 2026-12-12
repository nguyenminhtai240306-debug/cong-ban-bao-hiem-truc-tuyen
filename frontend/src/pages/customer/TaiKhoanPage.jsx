import React from 'react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { useAuth } from '../../context/AuthContext';

function getInitials(name) {
  if (!name) return 'KH';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[parts.length - 1]?.[0] || '')).toUpperCase() || 'KH';
}

const BIKE_ICON =
  'M5.5 20.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM18.5 20.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5.5 17h6l3-6h-4M15 6h3l2.2 7M9 11h3';
const PLANE_ICON =
  'M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z';

const CONTRACTS = [
  {
    icon: BIKE_ICON,
    title: 'TNDS chủ xe máy',
    object: 'Xe 59X1-234.56 · mô tô 2 bánh trên 50 cc',
    gcn: 'ABC-XM-27-000142',
    period: '15/09/2027 – 14/09/2028',
    status: 'Còn hiệu lực',
    renew: false,
    chipBg: '#E6F4EC',
    chipColor: '#17663A'
  },
  {
    icon: BIKE_ICON,
    title: 'TNDS chủ xe máy',
    object: 'Xe 59X1-678.90 · mô tô 2 bánh trên 50 cc',
    gcn: 'ABC-XM-26-003318',
    period: '22/09/2026 – 21/09/2027',
    status: 'Còn 7 ngày',
    renew: true,
    chipBg: '#FFF4DB',
    chipColor: '#6B4500'
  },
  {
    icon: PLANE_ICON,
    title: 'Du lịch trong nước · gói Nâng cao',
    object: 'Đà Lạt · 3 người · 4 ngày',
    gcn: 'ABC-DL-27-000087',
    period: '01/10/2027 – 04/10/2027',
    status: 'Chờ hiệu lực',
    renew: false,
    chipBg: '#E7EFFA',
    chipColor: '#1D4F91'
  },
  {
    icon: PLANE_ICON,
    title: 'Du lịch trong nước · gói Nâng cao',
    object: 'Phú Quốc · 2 người · 4 ngày',
    gcn: 'ABC-DL-27-000012',
    period: '10/06/2027 – 13/06/2027',
    status: 'Hết hạn',
    renew: false,
    chipBg: '#EFEDEA',
    chipColor: '#57555A'
  }
];

export default function TaiKhoanPage({ navigate }) {
  const { user, logout } = useAuth();
  const displayName = user?.name || 'Lê Minh Khoa';
  const displayEmail = user?.email || 'minhkhoa@example.com';

  const handleLogout = async (e) => {
    e.preventDefault();
    await logout();
    if (navigate) {
      navigate('/TrangChu', { replace: true });
    } else {
      window.location.href = '/TrangChu';
    }
  };

  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '16px', lineHeight: 1.6, background: '#F5F5F5' }}>
      <Header active="taikhoan" />

      <div className="wrap" style={{ paddingTop: '36px', paddingBottom: '64px', display: 'flex', flexWrap: 'wrap', gap: '28px', alignItems: 'flex-start' }}>
        <aside className="card" style={{ flex: '1 1 260px', minWidth: 0, padding: '20px' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '4px 6px 18px', borderBottom: '1px solid #ECE9E6', marginBottom: '12px' }}>
            <span style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#F4763F', color: '#2F2E33', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800 }}>
              {getInitials(displayName)}
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.35 }}>
              <strong style={{ color: '#2F2E33' }}>{displayName}</strong>
              <span style={{ fontSize: '13px', color: '#6B6B6B' }}>{displayEmail}</span>
            </span>
          </div>
          <nav aria-label="Tài khoản" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <a className="mi" href="/TaiKhoan" aria-current="page" style={{ background: '#FFF1E9', color: '#B8430F', fontWeight: 700 }}>Hợp đồng của tôi</a>
            <a className="mi" href="#">Đơn hàng</a>
            <a className="mi" href="#">Thông tin cá nhân</a>
            <a className="mi" href="#">Cài đặt thông báo</a>
            <a className="mi" href="/TrangChu" onClick={handleLogout}>Đăng xuất</a>
          </nav>
        </aside>

        <main style={{ flex: '999 1 600px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '30px', color: '#2F2E33', margin: 0 }}>
            Hợp đồng của tôi
          </h1>

          <section style={{ display: 'flex', flexWrap: 'wrap', gap: '16px 24px', alignItems: 'center', padding: '22px 24px', borderRadius: '18px', background: '#FFF1E9', border: '1.5px solid #F6C9B3' }}>
            <span style={{ flex: 'none', width: '48px', height: '48px', borderRadius: '14px', background: '#F4763F', color: '#2F2E33', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
            </span>
            <div style={{ flex: '1 1 320px' }}>
              <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '17px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>
                Bảo hiểm xe 59X1-678.90 hết hạn sau 7 ngày
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: '15px' }}>
                Hết hạn ngày 21/09/2027. Tái tục giữ nguyên thông tin xe, phí theo biểu phí hiện hành: <strong style={{ color: '#2F2E33' }}>66.000 đ/năm</strong>.
              </p>
            </div>
            <a className="btn" href="/DatMua">Tái tục một chạm</a>
          </section>

          <div role="group" aria-label="Lọc theo trạng thái" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button type="button" style={{ minHeight: '40px', padding: '0 16px', borderRadius: '999px', border: '1.5px solid #2F2E33', background: '#2F2E33', color: '#FFFFFF', fontFamily: 'inherit', fontWeight: 600, cursor: 'pointer' }}>Tất cả (4)</button>
            <button type="button" style={{ minHeight: '40px', padding: '0 16px', borderRadius: '999px', border: '1px solid #D6D3CF', background: '#FFFFFF', color: '#3F3E43', fontFamily: 'inherit', fontWeight: 600, cursor: 'pointer' }}>Còn hiệu lực (2)</button>
            <button type="button" style={{ minHeight: '40px', padding: '0 16px', borderRadius: '999px', border: '1px solid #D6D3CF', background: '#FFFFFF', color: '#3F3E43', fontFamily: 'inherit', fontWeight: 600, cursor: 'pointer' }}>Chờ hiệu lực (1)</button>
            <button type="button" style={{ minHeight: '40px', padding: '0 16px', borderRadius: '999px', border: '1px solid #D6D3CF', background: '#FFFFFF', color: '#3F3E43', fontFamily: 'inherit', fontWeight: 600, cursor: 'pointer' }}>Hết hạn (1)</button>
          </div>

          {CONTRACTS.map((c) => (
            <article key={c.gcn} className="card" style={{ padding: '22px 24px', display: 'flex', flexWrap: 'wrap', gap: '16px 24px', alignItems: 'center' }}>
              <span style={{ flex: 'none', width: '52px', height: '52px', borderRadius: '14px', background: '#FFF1E9', color: '#B8430F', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={c.icon} />
                </svg>
              </span>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 12px', alignItems: 'center' }}>
                  <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '17px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>{c.title}</h2>
                  <span className="chip" style={{ background: c.chipBg, color: c.chipColor }}>{c.status}</span>
                </div>
                <p style={{ margin: '2px 0 0', fontSize: '15px' }}>{c.object}</p>
              </div>
              <dl style={{ flex: '1 1 300px', margin: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px 20px' }}>
                <div>
                  <dt className="k">Số GCN</dt>
                  <dd className="v">{c.gcn}</dd>
                </div>
                <div>
                  <dt className="k">Hiệu lực</dt>
                  <dd className="v">{c.period}</dd>
                </div>
              </dl>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <a className="btn-o" href="/KetQua">Tải GCN</a>
                {c.renew && <a className="btn" href="/DatMua">Tái tục</a>}
              </div>
            </article>
          ))}
        </main>
      </div>

      <Footer />
    </div>
  );
}
