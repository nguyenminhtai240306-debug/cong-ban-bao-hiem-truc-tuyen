import React, { useState } from 'react';
import SiteHeader from '../../components/layout/SiteHeader';
import SiteFooter from '../../components/layout/SiteFooter';

const PAYMENT_METHODS = [
  { short: 'MoMo', label: 'Ví MoMo', note: 'Quét mã QR hoặc mở ứng dụng MoMo' },
  { short: 'VNPay', label: 'VNPay', note: 'Thẻ ATM nội địa, QR ngân hàng' }
];

export default function DatMuaPage() {
  const [selectedPay, setSelectedPay] = useState(0);

  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '16px', lineHeight: 1.6, background: '#F5F5F5' }}>
      <SiteHeader active="xe" />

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
        <form onSubmit={(e) => e.preventDefault()} style={{ flex: '1 1 600px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <section className="card" style={{ padding: '28px' }}>
            <h2 className="ct">Chủ xe, người nhận giấy chứng nhận</h2>
            <div className="grid">
              <label>
                <span className="lbl">Họ và tên</span>
                <input className="in" defaultValue="Lê Minh Khoa" />
              </label>
              <label>
                <span className="lbl">Số điện thoại</span>
                <input className="in" defaultValue="0912 345 678" />
              </label>
              <label style={{ gridColumn: '1 / -1' }}>
                <span className="lbl">Email</span>
                <input className="in" defaultValue="minhkhoa@example.com" />
                <span className="hint">Giấy chứng nhận PDF sẽ được gửi về email này.</span>
              </label>
              <label style={{ gridColumn: '1 / -1' }}>
                <span className="lbl">Địa chỉ</span>
                <input className="in" defaultValue="12 Nguyễn Trãi, Phường Bến Thành, TP. Hồ Chí Minh" />
              </label>
            </div>
          </section>

          <section className="card" style={{ padding: '28px' }}>
            <h2 className="ct">Thông tin xe</h2>
            <div className="grid">
              <label>
                <span className="lbl">Biển số</span>
                <input className="in" defaultValue="59X1-234.56" />
              </label>
              <label>
                <span className="lbl">Loại xe</span>
                <input className="ro" value="Xe mô tô 2 bánh trên 50 cc" readOnly />
              </label>
              <label>
                <span className="lbl">Số khung (không bắt buộc)</span>
                <input className="in" placeholder="Nhập nếu xe chưa có biển số" />
              </label>
              <label>
                <span className="lbl">Số máy (không bắt buộc)</span>
                <input className="in" placeholder="Nhập nếu xe chưa có biển số" />
              </label>
            </div>
            <p style={{ margin: '16px 0 0', padding: '12px 16px', borderRadius: '12px', background: '#F5F5F5', fontSize: '15px' }}>
              Hiệu lực: <strong style={{ color: '#2F2E33' }}>15/09/2027 đến hết 14/09/2028</strong> (1 năm)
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

          <label className="card" style={{ padding: '20px 24px', display: 'flex', gap: '14px', alignItems: 'flex-start', cursor: 'pointer' }}>
            <input type="checkbox" defaultChecked style={{ width: '22px', height: '22px', margin: '2px 0 0', accentColor: '#B8430F', flex: 'none' }} />
            <span style={{ fontSize: '15px' }}>
              Tôi đã đọc và đồng ý với <a href="#">Quy tắc bảo hiểm (QT-XM-2027.1)</a> và <a href="#">Chính sách xử lý dữ liệu cá nhân</a>. Thông tin đã khai là đúng.
            </span>
          </label>
        </form>

        <aside className="card" style={{ flex: '1 1 340px', minWidth: 0, padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '18px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>Đơn hàng</h2>
            <span style={{ padding: '3px 10px', borderRadius: '999px', background: '#FFF4DB', color: '#6B4500', fontSize: '13px', fontWeight: 600 }}>Chờ thanh toán</span>
          </div>
          <p style={{ margin: '4px 0 16px', fontSize: '14px', color: '#6B6B6B' }}>DH-270915-00142</p>
          <div style={{ padding: '14px 16px', borderRadius: '14px', background: '#FFF6F0', marginBottom: '8px' }}>
            <strong style={{ color: '#2F2E33', display: 'block' }}>Bảo hiểm TNDS chủ xe máy</strong>
            <span style={{ fontSize: '14px' }}>59X1-234.56 · 1 năm · từ 15/09/2027</span>
          </div>
          <div className="row">
            <span>Phí bảo hiểm</span>
            <span style={{ color: '#2F2E33' }}>60.000 đ</span>
          </div>
          <div className="row" style={{ borderBottom: '1px solid #ECE9E6' }}>
            <span>Thuế GTGT 10%</span>
            <span style={{ color: '#2F2E33' }}>6.000 đ</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', padding: '16px 0' }}>
            <span style={{ fontWeight: 700, color: '#2F2E33' }}>Tổng cộng</span>
            <strong style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '30px', color: '#B8430F' }}>66.000 đ</strong>
          </div>
          <p style={{ margin: '0 0 16px', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '14px', color: '#3F3E43' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B8430F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
            Đơn được giữ đến 10:11 · còn <strong>28:41</strong>
          </p>
          <a className="btn" href="/KetQua" style={{ width: '100%' }}>Thanh toán qua {PAYMENT_METHODS[selectedPay].label}</a>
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

      <SiteFooter />
    </div>
  );
}
