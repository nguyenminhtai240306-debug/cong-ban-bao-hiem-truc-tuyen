import React, { useEffect, useState } from 'react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { lookupCertificateApi } from '../../services/certificateService';

const MODES = [
  { key: 'code', label: 'Số giấy chứng nhận', placeholder: 'Ví dụ: ABC-XM-26-000001 hoặc ABC-DL-26-000001' },
  { key: 'plate', label: 'Biển số xe', placeholder: 'Ví dụ: 59X1-234.56' }
];

const VALIDITY_STYLE = {
  active: {
    border: '#BFE3CC',
    iconBg: '#E6F4EC',
    iconColor: '#17663A',
    chipBg: '#E6F4EC',
    chipColor: '#17663A'
  },
  pending_effective: {
    border: '#BDD4F2',
    iconBg: '#E7EFFA',
    iconColor: '#1D4F91',
    chipBg: '#E7EFFA',
    chipColor: '#1D4F91'
  },
  expired: {
    border: '#D6D3CF',
    iconBg: '#EFEDEA',
    iconColor: '#57555A',
    chipBg: '#EFEDEA',
    chipColor: '#57555A'
  }
};

export default function TraCuuPage() {
  const initialParams = new URLSearchParams(window.location.search);
  const initialToken = (initialParams.get('token') || '').trim();
  const initialCode = (initialParams.get('code') || '').trim();
  const initialPlate = (initialParams.get('plate') || '').trim();

  const [modeIndex, setModeIndex] = useState(initialPlate && !initialCode ? 1 : 0);
  const [query, setQuery] = useState(initialCode || initialPlate || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(Boolean(initialToken || initialCode || initialPlate));
  const [error, setError] = useState('');
  const [searchedOnce, setSearchedOnce] = useState(Boolean(initialToken || initialCode || initialPlate));

  const currentMode = MODES[modeIndex];

  const runLookup = async (params) => {
    setLoading(true);
    setError('');
    setSearchedOnce(true);
    try {
      const cert = await lookupCertificateApi(params);
      setResult(cert);
      if (params.token && cert?.certificate_number) {
        setModeIndex(0);
        setQuery(cert.certificate_number);
      }
    } catch (err) {
      setResult(null);
      if (err.response?.status === 429) {
        setError('Bạn đã vượt quá giới hạn 10 lần tra cứu mỗi giờ. Vui lòng thử lại sau.');
      } else {
        setError(err.response?.data?.message || 'Không tìm thấy giấy chứng nhận khớp với thông tin đã nhập.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Tu dong tra cuu khi mo tu ma QR (?token=...) hoac tu o tra cuu nhanh Trang chu (?code=...)
  useEffect(() => {
    if (initialToken) {
      runLookup({ token: initialToken });
    } else if (initialCode) {
      runLookup({ code: initialCode });
    } else if (initialPlate) {
      runLookup({ plate: initialPlate });
    }
  }, []);

  const handleSelectMode = (idx) => {
    setModeIndex(idx);
    setQuery('');
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setError(`Vui lòng nhập ${currentMode.label.toLowerCase()} cần tra cứu.`);
      setResult(null);
      return;
    }

    const params = modeIndex === 0 ? { code: trimmed } : { plate: trimmed };
    const url = modeIndex === 0
      ? `/TraCuu?code=${encodeURIComponent(trimmed)}`
      : `/TraCuu?plate=${encodeURIComponent(trimmed)}`;
    window.history.replaceState(null, '', url);
    runLookup(params);
  };

  const st = VALIDITY_STYLE[result?.validity_status] || VALIDITY_STYLE.active;
  const isTravel = result?.product_type === 'travel';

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

          <form className="card" onSubmit={handleSubmit} style={{ padding: '24px', border: 0, boxShadow: '0 12px 32px rgba(120, 40, 0, 0.10)' }}>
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
              <button className="btn" type="submit" disabled={loading} style={{ opacity: loading ? 0.65 : 1 }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.3-4.3" />
                </svg>
                {loading ? 'Đang tra cứu...' : 'Tra cứu'}
              </button>
            </div>
            <p style={{ margin: '12px 0 0', fontSize: '13px', color: '#6B6B6B' }}>
              Mỗi địa chỉ mạng được tra cứu tối đa 10 lần mỗi giờ.
            </p>
          </form>
        </div>
      </section>

      <section className="wrap" style={{ paddingTop: '40px', paddingBottom: '40px', maxWidth: '880px' }}>
        {loading && (
          <article className="card" style={{ padding: '32px', textAlign: 'center', color: '#57555A' }}>
            Đang kiểm tra thông tin giấy chứng nhận trên hệ thống...
          </article>
        )}

        {!loading && error && (
          <article className="card" role="alert" style={{ padding: '28px 32px', borderWidth: '2px', borderColor: '#F5C2C2', background: '#FFFDFD' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span style={{ flex: 'none', width: '44px', height: '44px', borderRadius: '50%', background: '#FDE8E6', color: '#A8251B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '20px' }}>
                !
              </span>
              <div>
                <strong style={{ color: '#A8251B', fontSize: '16px', display: 'block' }}>Không thể xác nhận giấy chứng nhận</strong>
                <p style={{ margin: '4px 0 0', fontSize: '15px', color: '#4A4A4A' }}>{error}</p>
              </div>
            </div>
          </article>
        )}

        {!loading && !error && !result && !searchedOnce && (
          <article className="card" style={{ padding: '28px 32px', textAlign: 'center', color: '#57555A' }}>
            <p style={{ margin: 0 }}>
              Nhập <strong>Số giấy chứng nhận</strong> (ví dụ: <code>ABC-XM-27-000142</code>) hoặc <strong>Biển số xe</strong> ở ô phía trên rồi bấm <strong>Tra cứu</strong>, hoặc quét trực tiếp mã QR in trên file PDF Giấy chứng nhận.
            </p>
          </article>
        )}

        {!loading && result && (
          <article className="card" style={{ padding: '32px', borderWidth: '2px', borderColor: st.border }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', paddingBottom: '20px', borderBottom: '1px solid #ECE9E6' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={{ width: '48px', height: '48px', borderRadius: '50%', background: st.iconBg, color: st.iconColor, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </span>
                <div>
                  <span className="chip" style={{ background: st.chipBg, color: st.chipColor }}>{result.validity_label}</span>
                  <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#6B6B6B' }}>Kiểm tra lúc {result.checked_at_formatted}</p>
                </div>
              </div>
              <span className="chip" style={{ background: '#FFF4DB', color: '#6B4500' }}>Bản thử nghiệm</span>
            </div>

            <dl style={{ margin: '24px 0 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px 32px' }}>
              <div>
                <dt className="k">Số giấy chứng nhận</dt>
                <dd className="v">{result.certificate_number}</dd>
              </div>
              <div>
                <dt className="k">Sản phẩm</dt>
                <dd className="v">{result.product_name}</dd>
              </div>
              <div>
                <dt className="k">{isTravel ? 'Người mua / Đại diện' : 'Chủ xe'}</dt>
                <dd className="v">{result.owner_name_masked}</dd>
              </div>
              {isTravel ? (
                <div>
                  <dt className="k">Chuyến đi</dt>
                  <dd className="v">{result.destination} · {result.travelers_count} người · {result.trip_days} ngày</dd>
                </div>
              ) : (
                <div>
                  <dt className="k">Biển số</dt>
                  <dd className="v">{result.license_plate_masked}</dd>
                </div>
              )}
              <div>
                <dt className="k">Số điện thoại</dt>
                <dd className="v">{result.owner_phone_masked}</dd>
              </div>
              <div>
                <dt className="k">Thời hạn</dt>
                <dd className="v">{result.start_date_formatted} – {result.end_date_formatted}</dd>
              </div>
            </dl>

            <p style={{ margin: '24px 0 0', padding: '12px 16px', borderRadius: '12px', background: '#F5F5F5', fontSize: '14px' }}>
              Thông tin cá nhân đã được che bớt. Chủ hợp đồng <a href="/TaiKhoan" style={{ fontWeight: 600 }}>đăng nhập</a> để xem đầy đủ và tải giấy chứng nhận.
            </p>
          </article>
        )}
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
              <span className="chip" style={{ background: '#E7EFFA', color: '#1D4F91' }}>Chờ hiệu lực</span>
              <p style={{ margin: '10px 0 0', fontSize: '15px' }}>Đã thanh toán và cấp GCN, chờ đến ngày bắt đầu hiệu lực.</p>
            </div>
            <div className="card" style={{ padding: '20px', border: 0 }}>
              <span className="chip" style={{ background: '#EFEDEA', color: '#57555A' }}>Hết hạn</span>
              <p style={{ margin: '10px 0 0', fontSize: '15px' }}>Đã qua ngày kết thúc. Chủ hợp đồng cần mua mới hoặc tái tục.</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
