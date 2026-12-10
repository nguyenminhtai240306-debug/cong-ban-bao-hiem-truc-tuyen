import React, { useState } from 'react';
import SiteHeader from '../../components/layout/SiteHeader';
import SiteFooter from '../../components/layout/SiteFooter';

const VEHICLE_TYPES = [
  { label: 'Xe mô tô 2 bánh trên 50 cc', note: 'Phổ biến nhất', price: 60000 },
  { label: 'Xe mô tô 2 bánh từ 50 cc trở xuống', note: 'Xe số, xe ga dung tích nhỏ', price: 55000 },
  { label: 'Xe máy điện', note: 'Xe gắn máy chạy điện', price: 55000 },
  { label: 'Xe mô tô 3 bánh', note: 'Xe ba bánh có động cơ', price: 290000 }
];

const formatVnd = (n) => `${n.toLocaleString('vi-VN')} đ`;

export default function TinhPhiPage() {
  const [selectedType, setSelectedType] = useState(0);
  const [years, setYears] = useState(1);

  const currentType = VEHICLE_TYPES[selectedType];
  const base = currentType.price * years;
  const vat = Math.round(base * 0.1);
  const total = base + vat;
  const endText = `14/09/${2027 + years}`;

  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '16px', lineHeight: 1.6, background: '#FFFFFF' }}>
      <SiteHeader active="xe" />

      <section style={{ background: '#FFF6F0' }}>
        <div className="wrap" style={{ paddingTop: '28px', paddingBottom: '40px' }}>
          <nav aria-label="Vị trí trang" style={{ fontSize: '14px', color: '#6B6B6B' }}>
            <a href="/TrangChu" style={{ textDecoration: 'none' }}>Trang chủ</a> <span aria-hidden="true">›</span> Bảo hiểm xe máy
          </nav>
          <span style={{ display: 'inline-block', marginTop: '18px', padding: '4px 12px', borderRadius: '999px', background: '#2F2E33', color: '#FFFFFF', fontSize: '13px', fontWeight: 600 }}>
            Bắt buộc theo Nghị định 67/2023/NĐ-CP
          </span>
          <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '36px', lineHeight: 1.2, color: '#2F2E33', margin: '14px 0 10px', maxWidth: '820px' }}>
            Bảo hiểm bắt buộc trách nhiệm dân sự của chủ xe máy
          </h1>
          <p style={{ margin: 0, maxWidth: '720px', fontSize: '17px' }}>
            Bồi thường cho người bị thiệt hại khi xe của bạn gây tai nạn. Chọn loại xe và thời hạn, phí hiện ngay bên phải.
          </p>
        </div>
      </section>

      <section className="wrap" style={{ paddingTop: '40px', paddingBottom: '56px', display: 'flex', flexWrap: 'wrap', gap: '28px', alignItems: 'flex-start' }}>
        <div className="card" style={{ flex: '1 1 560px', minWidth: 0, padding: '32px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <div>
            <h2 className="step"><span className="num">1</span>Chọn loại xe</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
              {VEHICLE_TYPES.map((item, i) => {
                const on = i === selectedType;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setSelectedType(i)}
                    aria-pressed={on}
                    style={{
                      textAlign: 'left',
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'flex-start',
                      padding: '16px',
                      borderRadius: '14px',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      border: `1.5px solid ${on ? '#B8430F' : '#E2DFDB'}`,
                      background: on ? '#FFF6F0' : '#FFFFFF'
                    }}
                  >
                    <span style={{ flex: 'none', marginTop: '3px', width: '18px', height: '18px', borderRadius: '50%', boxSizing: 'border-box', border: `2px solid ${on ? '#B8430F' : '#9C9893'}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: on ? '#B8430F' : 'transparent' }} />
                    </span>
                    <span style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ fontSize: '15px', fontWeight: 700, color: '#2F2E33' }}>{item.label}</span>
                      <span style={{ fontSize: '13px', color: '#6B6B6B' }}>{item.note}</span>
                      <span style={{ fontSize: '14px', fontWeight: 600, color: '#B8430F', marginTop: '4px' }}>{formatVnd(item.price)} /năm, chưa VAT</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="step"><span className="num">2</span>Thời hạn bảo hiểm</h2>
            <div style={{ display: 'flex', gap: '10px', maxWidth: '420px' }}>
              {[1, 2, 3].map((n) => {
                const on = n === years;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setYears(n)}
                    aria-pressed={on}
                    style={{
                      flex: '1 1 0',
                      minHeight: '48px',
                      borderRadius: '999px',
                      fontFamily: 'inherit',
                      fontSize: '15px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: `1.5px solid ${on ? '#B8430F' : '#D6D3CF'}`,
                      background: on ? '#B8430F' : '#FFFFFF',
                      color: on ? '#FFFFFF' : '#3F3E43'
                    }}
                  >
                    {n} năm
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="step"><span className="num">3</span>Thông tin xe</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
              <label>
                <span className="lbl">Biển số xe</span>
                <input className="in" defaultValue="59X1-234.56" />
              </label>
              <label>
                <span className="lbl">Ngày bắt đầu hiệu lực</span>
                <input className="in" defaultValue="15/09/2027" />
              </label>
            </div>
            <p style={{ margin: '10px 0 0', fontSize: '14px', color: '#6B6B6B' }}>
              Hiệu lực đến hết ngày {endText}. Ngày bắt đầu không được trước hôm nay.
            </p>
          </div>
        </div>

        <aside className="card" style={{ flex: '1 1 340px', minWidth: 0, padding: '28px', border: '2px solid #F4763F' }}>
          <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '19px', fontWeight: 700, color: '#2F2E33', margin: '0 0 8px' }}>Chi tiết phí</h2>
          <div className="row">
            <span>Loại xe</span>
            <span style={{ textAlign: 'right', color: '#2F2E33', fontWeight: 500 }}>{currentType.label}</span>
          </div>
          <div className="row">
            <span>Phí 1 năm (chưa VAT)</span>
            <span style={{ color: '#2F2E33' }}>{formatVnd(currentType.price)}</span>
          </div>
          <div className="row">
            <span>Phí {years} năm (chưa VAT)</span>
            <span style={{ color: '#2F2E33' }}>{formatVnd(base)}</span>
          </div>
          <div className="row">
            <span>Thuế GTGT 10%</span>
            <span style={{ color: '#2F2E33' }}>{formatVnd(vat)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', padding: '18px 0 6px' }}>
            <span style={{ fontWeight: 700, color: '#2F2E33' }}>Tổng thanh toán</span>
            <strong style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '30px', color: '#B8430F' }}>{formatVnd(total)}</strong>
          </div>
          <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#6B6B6B' }}>Mã báo giá BG-270915-0042 · giữ giá trong 24 giờ</p>
          <a className="btn" href="/DatMua" style={{ width: '100%' }}>Mua ngay</a>
          <p style={{ margin: '14px 0 0', fontSize: '13px', color: '#6B6B6B', display: 'flex', gap: '8px' }}>
            <svg style={{ flex: 'none', marginTop: '2px' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B6B6B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            Hệ thống tính lại phí khi tạo đơn; số tiền trên đây là số bạn sẽ trả.
          </p>
          <div style={{ marginTop: '22px', padding: '14px 16px', borderRadius: '14px', background: '#F5F5F5', fontSize: '14px' }}>
            Cần hỗ trợ? Gọi <strong style={{ color: '#2F2E33' }}>1900 xxxx</strong> (24/7)
          </div>
        </aside>
      </section>

      <section style={{ background: '#F5F5F5' }}>
        <div className="wrap" style={{ paddingTop: '56px', paddingBottom: '56px' }}>
          <h2 className="h2">Quyền lợi bảo hiểm</h2>
          <div className="bar" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginTop: '28px' }}>
            <div className="card" style={{ padding: '24px', border: 0 }}>
              <p style={{ margin: 0, fontSize: '14px', color: '#6B6B6B' }}>Thiệt hại về sức khỏe, tính mạng</p>
              <p style={{ margin: '6px 0 4px', fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '24px', fontWeight: 700, color: '#2F2E33' }}>150 triệu đồng</p>
              <p style={{ margin: 0, fontSize: '14px' }}>tối đa cho mỗi người, mỗi vụ tai nạn</p>
            </div>
            <div className="card" style={{ padding: '24px', border: 0 }}>
              <p style={{ margin: 0, fontSize: '14px', color: '#6B6B6B' }}>Thiệt hại về tài sản</p>
              <p style={{ margin: '6px 0 4px', fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '24px', fontWeight: 700, color: '#2F2E33' }}>50 triệu đồng</p>
              <p style={{ margin: 0, fontSize: '14px' }}>tối đa cho mỗi vụ tai nạn</p>
            </div>
            <div className="card" style={{ padding: '24px', border: 0 }}>
              <p style={{ margin: 0, fontSize: '14px', color: '#6B6B6B' }}>Khi xảy ra tai nạn</p>
              <p style={{ margin: '6px 0 4px', fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '24px', fontWeight: 700, color: '#2F2E33' }}>Hotline 24/7</p>
              <p style={{ margin: 0, fontSize: '14px' }}>hướng dẫn giữ hiện trường và hồ sơ bồi thường</p>
            </div>
          </div>
          <p style={{ margin: '18px 0 0', fontSize: '14px', color: '#6B6B6B' }}>Mức trách nhiệm theo Nghị định 67/2023/NĐ-CP.</p>
        </div>
      </section>

      <section className="wrap" style={{ paddingTop: '48px', paddingBottom: '64px' }}>
        <h2 className="h2">Tài liệu sản phẩm</h2>
        <div className="bar" />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: '24px' }}>
          <a href="#" className="card" style={{ flex: '1 1 300px', padding: '18px 20px', display: 'flex', gap: '14px', alignItems: 'center', textDecoration: 'none', color: '#2F2E33' }}>
            <span style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#FFF1E9', color: '#B8430F', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M8 13h8M8 17h5" />
              </svg>
            </span>
            <span style={{ display: 'flex', flexDirection: 'column' }}>
              <strong>Quy tắc bảo hiểm</strong>
              <span style={{ fontSize: '14px', color: '#6B6B6B' }}>PDF · phiên bản QT-XM-2027.1</span>
            </span>
          </a>

          <a href="/TrangChu#hoi-dap" className="card" style={{ flex: '1 1 300px', padding: '18px 20px', display: 'flex', gap: '14px', alignItems: 'center', textDecoration: 'none', color: '#2F2E33' }}>
            <span style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#FFF1E9', color: '#B8430F', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" />
              </svg>
            </span>
            <span style={{ display: 'flex', flexDirection: 'column' }}>
              <strong>Câu hỏi thường gặp</strong>
              <span style={{ fontSize: '14px', color: '#6B6B6B' }}>Mua, thanh toán, nhận giấy chứng nhận</span>
            </span>
          </a>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
