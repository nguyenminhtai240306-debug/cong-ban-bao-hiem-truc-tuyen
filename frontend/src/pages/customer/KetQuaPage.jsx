import React, { useMemo } from 'react';
import SiteHeader from '../../components/layout/SiteHeader';
import SiteFooter from '../../components/layout/SiteFooter';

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

export default function KetQuaPage() {
  const qrPath = useMemo(() => buildDemoQrPath(), []);

  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '16px', lineHeight: 1.6, background: '#F5F5F5' }}>
      <SiteHeader active="xe" />

      <div className="wrap" style={{ paddingTop: '40px', paddingBottom: '64px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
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
                Giấy chứng nhận đã được gửi tới <strong style={{ color: '#2F2E33' }}>minhkhoa@example.com</strong>
              </p>
            </div>
          </div>

          <dl style={{ flex: '1 1 440px', margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px 24px' }}>
            <div>
              <dt className="k">Mã đơn</dt>
              <dd className="v" style={{ margin: 0 }}>DH-270915-00142</dd>
            </div>
            <div>
              <dt className="k">Số tiền</dt>
              <dd className="v" style={{ margin: 0 }}>66.000 đ</dd>
            </div>
            <div>
              <dt className="k">Thanh toán qua</dt>
              <dd className="v" style={{ margin: 0 }}>Ví MoMo (thử)</dd>
            </div>
            <div>
              <dt className="k">Thời gian</dt>
              <dd className="v" style={{ margin: 0 }}>09:42, 15/09/2027</dd>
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
              BẢN THỬ NGHIỆM – KHÔNG CÓ GIÁ TRỊ
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap', paddingBottom: '16px', borderBottom: '4px solid #F4763F' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#F4763F', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </span>
                <span style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, color: '#2F2E33', letterSpacing: '0.02em' }}>BẢO HIỂM ABC</span>
              </div>
              <span style={{ fontSize: '14px', color: '#3F3E43' }}>
                Số: <strong style={{ color: '#2F2E33' }}>ABC-XM-27-000142</strong>
              </span>
            </div>

            <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '18px', lineHeight: 1.4, fontWeight: 800, color: '#2F2E33', textAlign: 'center', margin: '24px auto 24px', maxWidth: '520px' }}>
              GIẤY CHỨNG NHẬN BẢO HIỂM BẮT BUỘC TRÁCH NHIỆM DÂN SỰ CỦA CHỦ XE MÔ TÔ, XE GẮN MÁY
            </h2>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px 32px' }}>
              <dl style={{ flex: '1 1 340px', margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px 24px' }}>
                <div>
                  <dt className="k">Chủ xe</dt>
                  <dd className="v" style={{ margin: 0 }}>Lê Minh Khoa</dd>
                </div>
                <div>
                  <dt className="k">Biển số</dt>
                  <dd className="v" style={{ margin: 0 }}>59X1-234.56</dd>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <dt className="k">Địa chỉ</dt>
                  <dd className="v" style={{ margin: 0 }}>12 Nguyễn Trãi, Phường Bến Thành, TP. Hồ Chí Minh</dd>
                </div>
                <div>
                  <dt className="k">Loại xe</dt>
                  <dd className="v" style={{ margin: 0 }}>Mô tô 2 bánh trên 50 cc</dd>
                </div>
                <div>
                  <dt className="k">Phí (đã gồm VAT)</dt>
                  <dd className="v" style={{ margin: 0 }}>66.000 đ</dd>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <dt className="k">Thời hạn bảo hiểm</dt>
                  <dd className="v" style={{ margin: 0 }}>Từ 00:00 ngày 15/09/2027 đến 24:00 ngày 14/09/2028</dd>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <dt className="k">Mức trách nhiệm</dt>
                  <dd className="v" style={{ margin: 0 }}>Về người: 150.000.000 đ/người/vụ · Về tài sản: 50.000.000 đ/vụ</dd>
                </div>
              </dl>

              <figure style={{ flex: '0 0 168px', margin: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <svg width="160" height="160" viewBox="-2 -2 29 29" shapeRendering="crispEdges" role="img" aria-label="Mã QR tra cứu giấy chứng nhận" style={{ background: '#FFFFFF', border: '1px solid #ECE9E6', borderRadius: '8px' }}>
                  <path d={qrPath} fill="#2F2E33" />
                </svg>
                <figcaption style={{ fontSize: '13px', color: '#6B6B6B', textAlign: 'center' }}>Quét để kiểm tra hiệu lực</figcaption>
              </figure>
            </div>

            <p style={{ margin: '24px 0 0', paddingTop: '14px', borderTop: '1px solid #ECE9E6', fontSize: '13px', color: '#6B6B6B', display: 'flex', flexWrap: 'wrap', gap: '4px 20px', justifyContent: 'space-between' }}>
              <span>Cấp điện tử lúc 09:42 ngày 15/09/2027</span>
              <span>Hotline bồi thường 1900 xxxx</span>
            </p>
          </section>

          <aside style={{ flex: '1 1 320px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <a className="btn" href="#">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                </svg>
                Tải giấy chứng nhận (PDF)
              </a>
              <button className="btn-o" type="button">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M22 6l-10 7L2 6" />
                </svg>
                Gửi lại email
              </button>
              <a className="btn-o" href="/TaiKhoan">Xem hợp đồng của tôi</a>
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
      </div>

      <SiteFooter />
    </div>
  );
}
