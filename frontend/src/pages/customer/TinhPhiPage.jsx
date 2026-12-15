import React, { useEffect, useState } from 'react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { useCompany } from '../../context/CompanyContext';
import {
  createQuoteApi,
  getMotorbikeProductApi,
  getPolicyRulesPdfUrl,
  getTravelPolicyRulesPdfUrl,
  getTravelProductApi
} from '../../services/productService';

const DEFAULT_VEHICLE_TYPES = [
  { id: 1, code: 'MOTO_OVER_50CC', name: 'Xe mô tô 2 bánh trên 50 cc', note: 'Phổ biến nhất', annual_price: 60000 },
  { id: 2, code: 'MOTO_UNDER_50CC', name: 'Xe mô tô 2 bánh từ 50 cc trở xuống', note: 'Xe số, xe ga dung tích nhỏ', annual_price: 55000 },
  { id: 3, code: 'ELECTRIC_BIKE', name: 'Xe máy điện', note: 'Xe gắn máy chạy điện', annual_price: 55000 },
  { id: 4, code: 'MOTO_3_WHEEL', name: 'Xe mô tô 3 bánh', note: 'Xe ba bánh có động cơ', annual_price: 290000 }
];

const DEFAULT_TRAVEL_PACKAGES = [
  {
    id: 1,
    code: 'TRAVEL_BASIC',
    name: 'Gói Cơ bản',
    note: 'Phù hợp chuyến đi ngắn ngày, tiết kiệm chi phí',
    daily_price: 10000,
    accident_limit: '50.000.000 đ / người',
    medical_limit: '20.000.000 đ / người',
    delay_limit: '1.000.000 đ / chuyến'
  },
  {
    id: 2,
    code: 'TRAVEL_PLUS',
    name: 'Gói Nâng cao',
    note: 'Quyền lợi y tế và tai nạn cao gấp đôi, hỗ trợ hoãn/hủy chuyến',
    daily_price: 20000,
    accident_limit: '100.000.000 đ / người',
    medical_limit: '50.000.000 đ / người',
    delay_limit: '5.000.000 đ / chuyến'
  }
];

const POPULAR_DESTINATIONS = ['Đà Lạt', 'Phú Quốc', 'Đà Nẵng', 'Nha Trang', 'Hà Nội', 'Sa Pa'];

const formatVnd = (n) => `${Math.round(n || 0).toLocaleString('vi-VN')} đ`;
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
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function calcTravelEndDate(isoStart, days) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoStart || '');
  if (!match) return '—';
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + Math.max(1, days) - 1);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function detectProductFromUrl() {
  const param = new URLSearchParams(window.location.search).get('product');
  return param === 'travel' ? 'travel' : 'motorbike';
}

export default function TinhPhiPage({ navigate }) {
  const { company } = useCompany();
  const todayIso = getTodayIso();

  const urlProduct = detectProductFromUrl();
  const [productType, setProductType] = useState(urlProduct);

  useEffect(() => {
    setProductType(urlProduct);
  }, [urlProduct]);

  // Motorbike state
  const [vehicleTypes, setVehicleTypes] = useState(DEFAULT_VEHICLE_TYPES);
  const [vatRate, setVatRate] = useState(10);
  const [rulesVersion, setRulesVersion] = useState(company.policy_rules_version || 'QT-XM-2027.1');
  const [rulesPdfUrl, setRulesPdfUrl] = useState(getPolicyRulesPdfUrl());

  const [selectedTypeId, setSelectedTypeId] = useState(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem('quote_draft') || 'null');
      if (draft?.product_type !== 'travel' && draft?.vehicle_type_id) return Number(draft.vehicle_type_id);
    } catch {
      // ignore
    }
    return DEFAULT_VEHICLE_TYPES[0].id;
  });

  const [years, setYears] = useState(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem('quote_draft') || 'null');
      if (draft?.product_type !== 'travel' && [1, 2, 3].includes(Number(draft?.years))) return Number(draft.years);
    } catch {
      // ignore
    }
    return 1;
  });

  const [licensePlate, setLicensePlate] = useState('59X1-234.56');
  const [plateError, setPlateError] = useState('');

  // Travel state
  const [travelPackages, setTravelPackages] = useState(DEFAULT_TRAVEL_PACKAGES);
  const [travelRulesPdfUrl, setTravelRulesPdfUrl] = useState(getTravelPolicyRulesPdfUrl());
  const [selectedTravelId, setSelectedTravelId] = useState(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem('quote_draft') || 'null');
      if (draft?.product_type === 'travel' && draft?.travel_package_id) return Number(draft.travel_package_id);
    } catch {
      // ignore
    }
    return DEFAULT_TRAVEL_PACKAGES[0].id;
  });
  const [travelersCount, setTravelersCount] = useState(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem('quote_draft') || 'null');
      const n = Number(draft?.travelers_count);
      if (draft?.product_type === 'travel' && n >= 1 && n <= 10) return n;
    } catch {
      // ignore
    }
    return 2;
  });
  const [tripDays, setTripDays] = useState(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem('quote_draft') || 'null');
      const d = Number(draft?.trip_days);
      if (draft?.product_type === 'travel' && d >= 1 && d <= 30) return d;
    } catch {
      // ignore
    }
    return 4;
  });
  const [destination, setDestination] = useState('Đà Lạt');
  const [destError, setDestError] = useState('');

  // Shared quote state
  const [startDate, setStartDate] = useState(todayIso);
  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState('');
  const [quoting, setQuoting] = useState(false);
  const [submittingBuy, setSubmittingBuy] = useState(false);

  const isTravel = productType === 'travel';

  // Nap bang phi tu MySQL cho ca 2 san pham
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
      .catch(() => {});

    getTravelProductApi()
      .then((res) => {
        if (!mounted) return;
        if (Array.isArray(res.travel_packages) && res.travel_packages.length > 0) {
          setTravelPackages(res.travel_packages);
          setSelectedTravelId((prev) =>
            res.travel_packages.some((pkg) => pkg.id === prev) ? prev : res.travel_packages[0].id
          );
        }
        if (res.product?.rules_pdf_url) {
          setTravelRulesPdfUrl(res.product.rules_pdf_url);
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  // Goi POST /api/quotes de backend tinh phi & luu ma bao gia tu CSDL
  useEffect(() => {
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

    if (isTravel && !selectedTravelId) return;
    if (!isTravel && !selectedTypeId) return;

    let active = true;
    const timer = setTimeout(async () => {
      setQuoting(true);
      setQuoteError('');
      try {
        const payload = isTravel
          ? {
              product_type: 'travel',
              travel_package_id: selectedTravelId,
              trip_days: tripDays,
              travelers_count: travelersCount,
              start_date: startDate,
              destination: destination.trim() || null
            }
          : {
              product_type: 'motorbike',
              vehicle_type_id: selectedTypeId,
              years,
              start_date: startDate,
              license_plate: licensePlate.trim() || null
            };
        const savedQuote = await createQuoteApi(payload);
        if (active) {
          setQuote(savedQuote);
        }
      } catch (err) {
        if (!active) return;
        const errs = err.response?.data?.errors || {};
        const firstErr = Object.values(errs)[0]?.[0] || err.response?.data?.message || '';
        if (firstErr) {
          setQuoteError(firstErr);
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
  }, [isTravel, selectedTypeId, years, selectedTravelId, tripDays, travelersCount, startDate]);

  const currentType = vehicleTypes.find((v) => v.id === selectedTypeId) || vehicleTypes[0];
  const fallbackMotoBase = (currentType?.annual_price || 60000) * years;
  const fallbackMotoVat = Math.round(fallbackMotoBase * (vatRate / 100));

  const currentTravelPkg = travelPackages.find((p) => p.id === selectedTravelId) || travelPackages[0];
  const fallbackTravelTotal = (currentTravelPkg?.daily_price || 10000) * travelersCount * tripDays;

  const quoteMatchesProduct = quote && (quote.product_type || 'motorbike') === productType;

  const displayUnit = quoteMatchesProduct
    ? quote.unit_price
    : isTravel
      ? currentTravelPkg?.daily_price || 10000
      : currentType?.annual_price || 60000;
  const displayBase = quoteMatchesProduct
    ? quote.base_fee
    : isTravel
      ? fallbackTravelTotal
      : fallbackMotoBase;
  const displayVatRate = quoteMatchesProduct ? quote.vat_rate : isTravel ? 0 : vatRate;
  const displayVat = quoteMatchesProduct ? quote.vat_amount : isTravel ? 0 : fallbackMotoVat;
  const displayTotal = quoteMatchesProduct
    ? quote.total_amount
    : isTravel
      ? fallbackTravelTotal
      : fallbackMotoBase + fallbackMotoVat;
  const displayEndText = quoteMatchesProduct
    ? quote.end_date_formatted
    : isTravel
      ? calcTravelEndDate(startDate, tripDays)
      : calcFallbackEndDate(startDate, years);
  const displayQuoteCode = quoteMatchesProduct ? quote.quote_code : 'Đang tạo mã...';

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

    if (isTravel) {
      const cleanDest = destination.trim();
      if (cleanDest.length < 2) {
        setDestError('Vui lòng nhập điểm đến trong nước (ví dụ: Đà Lạt, Phú Quốc...).');
        return;
      }
      setDestError('');
    } else {
      const cleanPlate = licensePlate.replace(/\s+/g, ' ').trim();
      if (cleanPlate && !VN_PLATE_REGEX.test(cleanPlate)) {
        setPlateError('Biển số xe không đúng định dạng Việt Nam (ví dụ: 59X1-234.56).');
        return;
      }
    }

    if (quoteError) return;

    setSubmittingBuy(true);
    try {
      let activeQuote = quoteMatchesProduct ? quote : null;
      if (!activeQuote) {
        activeQuote = await createQuoteApi(
          isTravel
            ? {
                product_type: 'travel',
                travel_package_id: selectedTravelId,
                trip_days: tripDays,
                travelers_count: travelersCount,
                start_date: startDate,
                destination: destination.trim()
              }
            : {
                product_type: 'motorbike',
                vehicle_type_id: selectedTypeId,
                years,
                start_date: startDate,
                license_plate: licensePlate.replace(/\s+/g, ' ').trim() || null
              }
        );
        setQuote(activeQuote);
      }

      sessionStorage.removeItem('active_order');
      sessionStorage.setItem(
        'active_quote',
        JSON.stringify({
          ...activeQuote,
          product_type: productType,
          license_plate: isTravel ? null : licensePlate.replace(/\s+/g, ' ').trim(),
          destination: isTravel ? destination.trim() : null
        })
      );

      if (navigate) {
        navigate('/DatMua');
      } else {
        window.location.href = '/DatMua';
      }
    } catch (err) {
      const errs = err.response?.data?.errors || {};
      const firstErr =
        Object.values(errs)[0]?.[0] ||
        err.response?.data?.message ||
        'Không thể tạo báo giá. Vui lòng kiểm tra lại thông tin đã nhập.';
      setQuoteError(firstErr);
    } finally {
      setSubmittingBuy(false);
    }
  };

  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '16px', lineHeight: 1.6, background: '#FFFFFF' }}>
      <Header active={isTravel ? 'dulich' : 'xe'} />

      <section style={{ background: '#FFF6F0' }}>
        <div className="wrap" style={{ paddingTop: '28px', paddingBottom: '40px' }}>
          <nav aria-label="Vị trí trang" style={{ fontSize: '14px', color: '#6B6B6B' }}>
            <a href="/TrangChu" style={{ textDecoration: 'none' }}>Trang chủ</a>{' '}
            <span aria-hidden="true">›</span>{' '}
            {isTravel ? 'Bảo hiểm du lịch trong nước' : 'Bảo hiểm xe máy'}
          </nav>
          <span style={{ display: 'inline-block', marginTop: '18px', padding: '4px 12px', borderRadius: '999px', background: '#2F2E33', color: '#FFFFFF', fontSize: '13px', fontWeight: 600 }}>
            {isTravel ? 'Tự nguyện · Không chịu thuế GTGT' : 'Bắt buộc theo Nghị định 67/2023/NĐ-CP'}
          </span>
          <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '36px', lineHeight: 1.2, color: '#2F2E33', margin: '14px 0 10px', maxWidth: '820px' }}>
            {isTravel
              ? 'Bảo hiểm du lịch trong nước'
              : 'Bảo hiểm bắt buộc trách nhiệm dân sự của chủ xe máy'}
          </h1>
          <p style={{ margin: 0, maxWidth: '720px', fontSize: '17px' }}>
            {isTravel
              ? 'Chi trả chi phí y tế, tai nạn và hỗ trợ chuyến đi trong lãnh thổ Việt Nam. Mua một lần cho cả nhóm từ 1 đến 10 người, tối đa 30 ngày.'
              : 'Bồi thường cho người bị thiệt hại khi xe của bạn gây tai nạn. Chọn loại xe và thời hạn, phí hiện ngay bên phải.'}
          </p>
        </div>
      </section>

      <section className="wrap" style={{ paddingTop: '40px', paddingBottom: '56px', display: 'flex', flexWrap: 'wrap', gap: '28px', alignItems: 'flex-start' }}>
        {!isTravel ? (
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
        ) : (
          <div className="card" style={{ flex: '1 1 560px', minWidth: 0, padding: '32px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div>
              <h2 className="step"><span className="num">1</span>Chọn gói bảo hiểm du lịch</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                {travelPackages.map((pkg) => {
                  const on = pkg.id === currentTravelPkg?.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedTravelId(pkg.id)}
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
                      <span style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        <span style={{ fontSize: '15px', fontWeight: 700, color: '#2F2E33' }}>{pkg.name}</span>
                        <span style={{ fontSize: '13px', color: '#6B6B6B' }}>{pkg.note}</span>
                        <span style={{ fontSize: '12.5px', color: '#3F3E43', marginTop: '4px' }}>
                          Tai nạn: <strong>{pkg.accident_limit}</strong> · Y tế: <strong>{pkg.medical_limit}</strong>
                        </span>
                        <span style={{ fontSize: '14px', fontWeight: 700, color: '#B8430F', marginTop: '4px' }}>
                          {formatVnd(pkg.daily_price)} /người/ngày
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h2 className="step"><span className="num">2</span>Số người & thời gian chuyến đi</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                <label>
                  <span className="lbl">Số người tham gia (1 – 10 người)</span>
                  <input
                    className="in"
                    type="number"
                    min={1}
                    max={10}
                    value={travelersCount}
                    onChange={(e) => setTravelersCount(Math.min(10, Math.max(1, Number(e.target.value) || 1)))}
                  />
                </label>
                <label>
                  <span className="lbl">Số ngày đi (1 – 30 ngày)</span>
                  <input
                    className="in"
                    type="number"
                    min={1}
                    max={30}
                    value={tripDays}
                    onChange={(e) => setTripDays(Math.min(30, Math.max(1, Number(e.target.value) || 1)))}
                  />
                </label>
              </div>
            </div>

            <div>
              <h2 className="step"><span className="num">3</span>Điểm đến & ngày khởi hành</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                <label>
                  <span className="lbl">Điểm đến trong nước</span>
                  <input
                    className="in"
                    value={destination}
                    onChange={(e) => {
                      setDestination(e.target.value);
                      if (destError) setDestError('');
                    }}
                    placeholder="Ví dụ: Đà Lạt, Phú Quốc..."
                  />
                  {destError && (
                    <span style={{ display: 'block', fontSize: '13px', color: '#A8251B', marginTop: '5px', paddingLeft: '14px' }}>
                      {destError}
                    </span>
                  )}
                </label>
                <label>
                  <span className="lbl">Ngày khởi hành</span>
                  <input
                    className="in"
                    type="date"
                    min={todayIso}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </label>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                {POPULAR_DESTINATIONS.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => {
                      setDestination(city);
                      setDestError('');
                    }}
                    style={{
                      padding: '4px 12px',
                      borderRadius: '999px',
                      border: destination === city ? '1.5px solid #B8430F' : '1px solid #D6D3CF',
                      background: destination === city ? '#FFF1E9' : '#FFFFFF',
                      color: destination === city ? '#B8430F' : '#3F3E43',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontFamily: 'inherit'
                    }}
                  >
                    {city}
                  </button>
                ))}
              </div>
              {quoteError ? (
                <p role="alert" style={{ margin: '10px 0 0', fontSize: '14px', color: '#A8251B', fontWeight: 500 }}>
                  {quoteError}
                </p>
              ) : (
                <p style={{ margin: '10px 0 0', fontSize: '14px', color: '#6B6B6B' }}>
                  Hiệu lực chuyến đi đến hết ngày {displayEndText} ({tripDays} ngày). Ngày khởi hành không được trước hôm nay.
                </p>
              )}
            </div>
          </div>
        )}

        <aside className="card" style={{ flex: '1 1 340px', minWidth: 0, padding: '28px', border: '2px solid #F4763F' }}>
          <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '19px', fontWeight: 700, color: '#2F2E33', margin: '0 0 8px' }}>Chi tiết phí</h2>
          {!isTravel ? (
            <>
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
            </>
          ) : (
            <>
              <div className="row">
                <span>Gói bảo hiểm</span>
                <span style={{ textAlign: 'right', color: '#2F2E33', fontWeight: 500 }}>{currentTravelPkg?.name}</span>
              </div>
              <div className="row">
                <span>Đơn giá / người / ngày</span>
                <span style={{ color: '#2F2E33' }}>{formatVnd(displayUnit)}</span>
              </div>
              <div className="row">
                <span>Quy mô chuyến đi</span>
                <span style={{ color: '#2F2E33' }}>{travelersCount} người × {tripDays} ngày</span>
              </div>
              <div className="row">
                <span>Thuế GTGT</span>
                <span style={{ color: '#17663A', fontWeight: 600 }}>0% (Không chịu thuế)</span>
              </div>
            </>
          )}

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
          {!isTravel ? (
            <>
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
            </>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginTop: '28px' }}>
                <div className="card" style={{ padding: '24px', border: 0 }}>
                  <p style={{ margin: 0, fontSize: '14px', color: '#6B6B6B' }}>Tai nạn cá nhân</p>
                  <p style={{ margin: '6px 0 4px', fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '24px', fontWeight: 700, color: '#2F2E33' }}>{currentTravelPkg?.accident_limit || '50.000.000 đ / người'}</p>
                  <p style={{ margin: 0, fontSize: '14px' }}>chi trả tử vong hoặc thương tật do tai nạn trong chuyến đi</p>
                </div>
                <div className="card" style={{ padding: '24px', border: 0 }}>
                  <p style={{ margin: 0, fontSize: '14px', color: '#6B6B6B' }}>Chi phí y tế phát sinh</p>
                  <p style={{ margin: '6px 0 4px', fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '24px', fontWeight: 700, color: '#2F2E33' }}>{currentTravelPkg?.medical_limit || '20.000.000 đ / người'}</p>
                  <p style={{ margin: 0, fontSize: '14px' }}>cấp cứu, nằm viện do tai nạn hoặc ốm đau đột xuất</p>
                </div>
                <div className="card" style={{ padding: '24px', border: 0 }}>
                  <p style={{ margin: 0, fontSize: '14px', color: '#6B6B6B' }}>Hoãn / hủy chuyến đi</p>
                  <p style={{ margin: '6px 0 4px', fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '24px', fontWeight: 700, color: '#2F2E33' }}>{currentTravelPkg?.delay_limit || '1.000.000 đ / chuyến'}</p>
                  <p style={{ margin: 0, fontSize: '14px' }}>hỗ trợ chi phí phát sinh do thời tiết hoặc sự cố vận chuyển</p>
                </div>
              </div>
              <p style={{ margin: '18px 0 0', fontSize: '14px', color: '#6B6B6B' }}>Áp dụng cho mọi chuyến đi trong lãnh thổ Việt Nam (phiên bản quy tắc QT-DL-2027.1).</p>
            </>
          )}
        </div>
      </section>

      <section className="wrap" style={{ paddingTop: '48px', paddingBottom: '64px' }}>
        <h2 className="h2">Tài liệu sản phẩm</h2>
        <div className="bar" />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: '24px' }}>
          <a
            href={isTravel ? travelRulesPdfUrl : rulesPdfUrl}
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
              <span style={{ fontSize: '14px', color: '#6B6B6B' }}>PDF · phiên bản {isTravel ? 'QT-DL-2027.1' : rulesVersion}</span>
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
