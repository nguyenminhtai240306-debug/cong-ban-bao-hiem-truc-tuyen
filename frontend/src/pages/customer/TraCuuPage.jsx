import React, { useState } from 'react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

const MODES = [
  { label: 'Số giấy chứng nhận', placeholder: 'Ví dụ: ABC-XM-27-000142', value: 'ABC-XM-27-000142' },
  { label: 'Biển số xe', placeholder: 'Ví dụ: 59X1-234.56', value: '' }
];

export default function TraCuuPage() {
  const [modeIndex, setModeIndex] = useState(0);
  const [query, setQuery] = useState(() => {
    const codeFromUrl = new URLSearchParams(window.location.search).get('code');
    return codeFromUrl ? codeFromUrl.trim() : MODES[0].value;
  });

  const currentMode = MODES[modeIndex];

  const handleSelectMode = (idx) => {
    setModeIndex(idx);
    setQuery(MODES[idx].value);
  };

  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '16px', lineHeight: 1.6, background: '#FFFFFF' }}>
      <Header active="tracuu" />

      <section style={{ background: '#FFF6F0' }}>
        <div className="wrap" style={{ paddingTop: '48px', paddingBottom: '56px', maxWidth: '880px' }}>
          <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '36px', color: '#2F2E33', margin: '0 0 8px', textAlign: 'center' }}>
            Tra cứu giấy chứng nhận
          </h1>
          <p style={{ margin: '0 auto 28px', textAlign: 'center', maxWidth: '600px' }}>
            Kiểm tra một giấy chứng nhận bảo hiểm còn hiệu lực hay không. Bạn cũng có thể quét mã QR in trên giấy chứng nhận.
          </p>

          <form className="card" onSubmit={(e) => e.preventDefault()} style={{ padding: '24px', border: 0, boxShadow: '0 12px 32px rgba(120, 40, 0, 0.10)' }}>
            <div role="group" aria-label="Tra cứu theo" style={{ display: 'inline-flex', gap: '6px', padding: '4px', borderRadius: '999px', background: '#F5F5F5', marginBottom: '16px' }}>
              {MODES.map((m, i) => {
                const on = i === modeIndex;
                return (
                  <button
                    key={m.label}
                    type="button"
                    onClick={() => handleSelectMode(i)}
                    aria-pressed={on}
                    style={{
                      minHeight: '40px',
                      padding: '0 18px',
                      borderRadius: '999px',
                      border: 0,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      fontSize: '15px',
                      fontWeight: 600,
                      background: on ? '#FFFFFF' : 'transparent',
                      color: on ? '#B8430F' : '#3F3E43'
                    }}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <label style={{ flex: '1 1 320px' }}>
                <span style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
                  {currentMode.label}
                </span>
                <input
                  className="in"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={currentMode.placeholder}
                />
              </label>
              <button className="btn" type="button">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.3-4.3" />
                </svg>
                Tra cứu
              </button>
            </div>
            <p style={{ margin: '12px 0 0', fontSize: '13px', color: '#6B6B6B' }}>
              Mỗi địa chỉ mạng được tra cứu tối đa 10 lần mỗi giờ.
            </p>
          </form>
        </div>
      </section>

      <section className="wrap" style={{ paddingTop: '40px', paddingBottom: '40px', maxWidth: '880px' }}>
        <article className="card" style={{ padding: '32px', borderWidth: '2px', borderColor: '#BFE3CC' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', paddingBottom: '20px', borderBottom: '1px solid #ECE9E6' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#E6F4EC', color: '#17663A', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              </span>
              <div>
                <span className="chip" style={{ background: '#E6F4EC', color: '#17663A' }}>Còn hiệu lực</span>
                <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#6B6B6B' }}>Kiểm tra lúc 10:05 ngày 20/09/2027</p>
              </div>
            </div>
            <span className="chip" style={{ background: '#FFF4DB', color: '#6B4500' }}>Bản thử nghiệm</span>
          </div>

          <dl style={{ margin: '24px 0 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px 32px' }}>
            <div>
              <dt className="k">Số giấy chứng nhận</dt>
              <dd className="v">ABC-XM-27-000142</dd>
            </div>
            <div>
              <dt className="k">Sản phẩm</dt>
              <dd className="v">TNDS bắt buộc chủ xe máy</dd>
            </div>
            <div>
              <dt className="k">Chủ xe</dt>
              <dd className="v">Lê M*** K***</dd>
            </div>
            <div>
              <dt className="k">Biển số</dt>
              <dd className="v">59X1-***.56</dd>
            </div>
            <div>
              <dt className="k">Số điện thoại</dt>
              <dd className="v">09** *** *78</dd>
            </div>
            <div>
              <dt className="k">Thời hạn</dt>
              <dd className="v">15/09/2027 – 14/09/2028</dd>
            </div>
          </dl>

          <p style={{ margin: '24px 0 0', padding: '12px 16px', borderRadius: '12px', background: '#F5F5F5', fontSize: '14px' }}>
            Thông tin cá nhân đã được che bớt. Chủ hợp đồng đăng nhập để xem đầy đủ và tải giấy chứng nhận.
          </p>
        </article>
      </section>

      <section style={{ background: '#F5F5F5' }}>
        <div className="wrap" style={{ paddingTop: '40px', paddingBottom: '56px', maxWidth: '880px' }}>
          <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '20px', fontWeight: 700, color: '#2F2E33', margin: '0 0 16px' }}>
            Ý nghĩa trạng thái
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div className="card" style={{ padding: '20px', border: 0 }}>
              <span className="chip" style={{ background: '#E6F4EC', color: '#17663A' }}>Còn hiệu lực</span>
              <p style={{ margin: '10px 0 0', fontSize: '15px' }}>Đang trong thời hạn bảo hiểm, chưa bị hủy.</p>
            </div>
            <div className="card" style={{ padding: '20px', border: 0 }}>
              <span className="chip" style={{ background: '#EFEDEA', color: '#57555A' }}>Hết hạn</span>
              <p style={{ margin: '10px 0 0', fontSize: '15px' }}>Đã qua ngày kết thúc. Chủ xe cần mua mới hoặc tái tục.</p>
            </div>
            <div className="card" style={{ padding: '20px', border: 0 }}>
              <span className="chip" style={{ background: '#FDE8E6', color: '#A8251B' }}>Đã hủy</span>
              <p style={{ margin: '10px 0 0', fontSize: '15px' }}>Hợp đồng đã chấm dứt trước hạn, không còn giá trị.</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
