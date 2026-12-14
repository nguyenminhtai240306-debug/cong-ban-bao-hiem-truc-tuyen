import React, { useEffect, useState } from 'react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { useCompany } from '../../context/CompanyContext';
import {
  createQuoteApi,
  getMotorbikeProductApi,
  getPolicyRulesPdfUrl
} from '../../services/productService';

const DEFAULT_VEHICLE_TYPES = [
  { id: 1, code: 'MOTO_OVER_50CC', name: 'Xe mô tô 2 bánh trên 50 cc', note: 'Phổ biến nhất', annual_price: 60000 },
  { id: 2, code: 'MOTO_UNDER_50CC', name: 'Xe mô tô 2 bánh từ 50 cc trở xuống', note: 'Xe số, xe ga dung tích nhỏ', annual_price: 55000 },
  { id: 3, code: 'ELECTRIC_BIKE', name: 'Xe máy điện', note: 'Xe gắn máy chạy điện', annual_price: 55000 },
  { id: 4, code: 'MOTO_3_WHEEL', name: 'Xe mô tô 3 bánh', note: 'Xe ba bánh có động cơ', annual_price: 290000 }
];

const formatVnd = (n) => `${Math.round(n).toLocaleString('vi-VN')} đ`;
const VN_PLATE_REGEX = /^\d{2}[-\s]?[A-Z]{1,2}\d?[-\s]?(?:\d{3}\.\d{2}|\d{4,5})$/i;

function getTodayIso() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function calcFallbackEndDate(isoStart, years) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoStart || '');
  if (!match) return '—';
  const d = new Date(Number(match[1]) + years, Number(match[2]) - 1, Number(match[3]) - 1);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export default function TinhPhiPage({ navigate }) {
  const { company } = useCompany();
  const todayIso = getTodayIso();

  const [vehicleTypes, setVehicleTypes] = useState(DEFAULT_VEHICLE_TYPES);
  const [vatRate, setVatRate] = useState(10);
  const [rulesVersion, setRulesVersion] = useState(company.policy_rules_version || 'QT-XM-2027.1');
  const [rulesPdfUrl, setRulesPdfUrl] = useState(getPolicyRulesPdfUrl());

  const [selectedTypeId, setSelectedTypeId] = useState(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem('quote_draft') || 'null');
      if (draft?.vehicle_type_id) return Number(draft.vehicle_type_id);
    } catch {
      // ignore
    }
    return DEFAULT_VEHICLE_TYPES[0].id;
  });

  const [years, setYears] = useState(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem('quote_draft') || 'null');
      if ([1, 2, 3].includes(Number(draft?.years))) return Number(draft.years);
    } catch {
      // ignore
    }
    return 1;
  });

  const [licensePlate, setLicensePlate] = useState('59X1-234.56');
  const [plateError, setPlateError] = useState('');
  const [startDate, setStartDate] = useState(todayIso);
  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState('');
  const [quoting, setQuoting] = useState(false);
  const [submittingBuy, setSubmittingBuy] = useState(false);

  // Nap bang phi & thong tin san pham tu MySQL
  useEffect(() => {
    let mounted = true;
    getMotorbikeProductApi()
      .then((res) => {
        if (!mounted) return;
        if (Array.isArray(res.vehicle_types) && res.vehicle_types.length > 0) {
          setVehicleTypes(res.vehicle_types);
          setSelectedTypeId((prev) =>
            res.vehicle_types.some((vt) => vt.id === prev) ? prev : res.vehicle_types[0].id
          );
        }
        if (res.product) {
          if (typeof res.product.vat_rate === 'number') setVatRate(res.product.vat_rate);
          if (res.product.policy_rules_version) setRulesVersion(res.product.policy_rules_version);
          if (res.product.rules_pdf_url) setRulesPdfUrl(res.product.rules_pdf_url);
        }
      })
      .catch(() => {
        // Giu gia tri mac dinh neu backend chua bat
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Goi POST /api/quotes de backend tinh phi & luu ma bao gia tu CSDL
  useEffect(() => {
    if (!selectedTypeId) return;
    if (!startDate) {
      setQuote(null);
      setQuoteError('Vui lòng chọn ngày bắt đầu hiệu lực.');
      return;
    }
    if (startDate < todayIso) {
      setQuote(null);
      setQuoteError('Ngày bắt đầu hiệu lực không được nằm trong quá khứ.');
      return;
    }
    let active = true;
    const timer = setTimeout(async () => {
      setQuoting(true);
      setQuoteError('');
      try {
        const savedQuote = await createQuoteApi({
          vehicle_type_id: selectedTypeId,
          years,
          start_date: startDate,
          license_plate: licensePlate.trim() || null
        });
        if (active) {
          setQuote(savedQuote);
        }
      } catch (err) {
        if (!active) return;
        const msg =
          err.response?.data?.errors?.start_date?.[0] ||
          err.response?.data?.errors?.vehicle_type_id?.[0] ||
          err.response?.data?.errors?.years?.[0] ||
          err.response?.data?.message ||
          '';
        if (msg) {
          setQuoteError(msg);
          setQuote(null);
        }
      } finally {
        if (active) setQuoting(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [selectedTypeId, years, startDate]);

  const currentType = vehicleTypes.find((v) => v.id === selectedTypeId) || vehicleTypes[0];
  const fallbackBase = (currentType?.annual_price || 60000) * years;
  const fallbackVat = Math.round(fallbackBase * (vatRate / 100));

  const displayUnit = quote ? quote.unit_price : (currentType?.annual_price || 60000);
  const displayBase = quote ? quote.base_fee : fallbackBase;
  const displayVatRate = quote ? quote.vat_rate : vatRate;
  const displayVat = quote ? quote.vat_amount : fallbackVat;
  const displayTotal = quote ? quote.total_amount : fallbackBase + fallbackVat;
  const displayEndText = quote ? quote.end_date_formatted : calcFallbackEndDate(startDate, years);
  const displayQuoteCode = quote ? quote.quote_code : 'Đang tạo mã...';

  const handleBuyNow = async (e) => {
    e.preventDefault();
    if (!startDate) {
      setQuoteError('Vui lòng chọn ngày bắt đầu hiệu lực.');
      return;
    }
    if (startDate < todayIso) {
      setQuoteError('Ngày bắt đầu hiệu lực không được nằm trong quá khứ.');
      return;
    }
    const cleanPlate = licensePlate.replace(/\s+/g, ' ').trim();
    if (cleanPlate && !VN_PLATE_REGEX.test(cleanPlate)) {
      setPlateError('Biển số xe không đúng định dạng Việt Nam (ví dụ: 59X1-234.56).');
      return;
    }
    if (quoteError) return;

    setSubmittingBuy(true);
    try {
      let activeQuote = quote;
      if (!activeQuote) {
        activeQuote = await createQuoteApi({
          vehicle_type_id: selectedTypeId,
          years,
          start_date: startDate,
          license_plate: cleanPlate || null
        });
        setQuote(activeQuote);
      }

      sessionStorage.removeItem('active_order');
      sessionStorage.setItem(
        'active_quote',
        JSON.stringify({
          ...activeQuote,
          license_plate: cleanPlate
        })
      );

      if (navigate) {
        navigate('/DatMua');
      } else {
        window.location.href = '/DatMua';
      }
    } catch (err) {
      const msg =
        err.response?.data?.errors?.start_date?.[0] ||
        err.response?.data?.message ||
        'Không thể tạo báo giá. Vui lòng kiểm tra lại ngày bắt đầu hiệu lực.';
      setQuoteError(msg);
    } finally {
      setSubmittingBuy(false);
    }
  };

  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '16px', lineHeight: 1.6, background: '#FFFFFF' }}>
      <Header active="xe" />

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
              {vehicleTypes.map((item) => {
                const on = item.id === currentType?.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedTypeId(item.id)}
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
                      <span style={{ fontSize: '15px', fontWeight: 700, color: '#2F2E33' }}>{item.name}</span>
                      <span style={{ fontSize: '13px', color: '#6B6B6B' }}>{item.note}</span>
                      <span style={{ fontSize: '14px', fontWeight: 600, color: '#B8430F', marginTop: '4px' }}>{formatVnd(item.annual_price)} /năm, chưa VAT</span>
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
                <input
                  className="in"
                  value={licensePlate}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setLicensePlate(nextVal);
                    const cleaned = nextVal.replace(/\s+/g, ' ').trim();
                    if (cleaned && !VN_PLATE_REGEX.test(cleaned)) {
                      setPlateError('Biển số xe không đúng định dạng Việt Nam (ví dụ: 59X1-234.56).');
                    } else {
                      setPlateError('');
                    }
                  }}
                  placeholder="Ví dụ: 59X1-234.56"
                />
                {plateError && (
                  <span style={{ display: 'block', fontSize: '13px', color: '#A8251B', marginTop: '5px', paddingLeft: '14px' }}>
                    {plateError}
                  </span>
                )}
              </label>
              <label>
                <span className="lbl">Ngày bắt đầu hiệu lực</span>
                <input
                  className="in"
                  type="date"
                  min={todayIso}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </label>
            </div>
            {quoteError ? (
              <p role="alert" style={{ margin: '10px 0 0', fontSize: '14px', color: '#A8251B', fontWeight: 500 }}>
                {quoteError}
              </p>
            ) : (
              <p style={{ margin: '10px 0 0', fontSize: '14px', color: '#6B6B6B' }}>
                Hiệu lực đến hết ngày {displayEndText}. Ngày bắt đầu không được trước hôm nay.
              </p>
            )}
          </div>
        </div>

        <aside className="card" style={{ flex: '1 1 340px', minWidth: 0, padding: '28px', border: '2px solid #F4763F' }}>
          <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '19px', fontWeight: 700, color: '#2F2E33', margin: '0 0 8px' }}>Chi tiết phí</h2>
          <div className="row">
            <span>Loại xe</span>
            <span style={{ textAlign: 'right', color: '#2F2E33', fontWeight: 500 }}>{currentType?.name}</span>
          </div>
          <div className="row">
            <span>Phí 1 năm (chưa VAT)</span>
            <span style={{ color: '#2F2E33' }}>{formatVnd(displayUnit)}</span>
          </div>
          <div className="row">
            <span>Phí {years} năm (chưa VAT)</span>
            <span style={{ color: '#2F2E33' }}>{formatVnd(displayBase)}</span>
          </div>
          <div className="row">
            <span>Thuế GTGT {displayVatRate}%</span>
            <span style={{ color: '#2F2E33' }}>{formatVnd(displayVat)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', padding: '18px 0 6px' }}>
            <span style={{ fontWeight: 700, color: '#2F2E33' }}>Tổng thanh toán</span>
            <strong style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '30px', color: '#B8430F' }}>{formatVnd(displayTotal)}</strong>
          </div>
          <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#6B6B6B' }}>
            {quoting ? 'Đang cập nhật mã báo giá...' : `Mã báo giá ${displayQuoteCode} · giữ giá trong 24 giờ`}
          </p>
          <a
            className="btn"
            href="/DatMua"
            onClick={handleBuyNow}
            aria-disabled={Boolean(quoteError) || submittingBuy}
            style={{ width: '100%', opacity: quoteError || submittingBuy ? 0.65 : 1 }}
          >
            {submittingBuy ? 'Đang chuyển...' : 'Mua ngay'}
          </a>
          <p style={{ margin: '14px 0 0', fontSize: '13px', color: '#6B6B6B', display: 'flex', gap: '8px' }}>
            <svg style={{ flex: 'none', marginTop: '2px' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B6B6B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            Hệ thống tính lại phí khi tạo đơn; số tiền trên đây là số bạn sẽ trả.
          </p>
          <div style={{ marginTop: '22px', padding: '14px 16px', borderRadius: '14px', background: '#F5F5F5', fontSize: '14px' }}>
            Cần hỗ trợ? Gọi <strong style={{ color: '#2F2E33' }}>{company.hotline}</strong> (24/7)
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
          <a
            href={rulesPdfUrl}
            target="_blank"
            rel="noreferrer"
            className="card"
            style={{ flex: '1 1 300px', padding: '18px 20px', display: 'flex', gap: '14px', alignItems: 'center', textDecoration: 'none', color: '#2F2E33' }}
          >
            <span style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#FFF1E9', color: '#B8430F', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M8 13h8M8 17h5" />
              </svg>
            </span>
            <span style={{ display: 'flex', flexDirection: 'column' }}>
              <strong>Quy tắc bảo hiểm</strong>
              <span style={{ fontSize: '14px', color: '#6B6B6B' }}>PDF · phiên bản {rulesVersion}</span>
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

      <Footer />
    </div>
  );
}
