import React, { useEffect, useState } from 'react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { getMotorbikeProductApi, getTravelProductApi } from '../../services/productService';

const DEFAULT_VEHICLE_TYPES = [
  { id: 1, code: 'MOTO_OVER_50CC', name: 'Xe mô tô 2 bánh trên 50 cc', note: 'Phổ biến nhất', annual_price: 60000 },
  { id: 2, code: 'MOTO_UNDER_50CC', name: 'Xe mô tô 2 bánh từ 50 cc trở xuống', note: 'Xe số, xe ga dung tích nhỏ', annual_price: 55000 },
  { id: 3, code: 'ELECTRIC_BIKE', name: 'Xe máy điện', note: 'Xe gắn máy chạy điện', annual_price: 55000 },
  { id: 4, code: 'MOTO_3_WHEEL', name: 'Xe mô tô 3 bánh', note: 'Xe ba bánh có động cơ', annual_price: 290000 }
];

const DEFAULT_TRAVEL_PACKAGES = [
  { id: 1, code: 'TRAVEL_BASIC', name: 'Gói Cơ bản', note: 'Tiết kiệm chi phí', daily_price: 10000 },
  { id: 2, code: 'TRAVEL_PLUS', name: 'Gói Nâng cao', note: 'Quyền lợi y tế & tai nạn cao gấp đôi', daily_price: 20000 }
];

const DEFAULT_FAQS = [
  {
    question: 'Giấy chứng nhận điện tử dùng thay bản giấy được không?',
    answer: 'Được. Khi được kiểm tra, bạn xuất trình file PDF hoặc mã QR trên điện thoại. Người kiểm tra quét mã để xem hiệu lực.'
  },
  {
    question: 'Thanh toán xong bao lâu thì nhận được giấy chứng nhận?',
    answer: 'Thường trong vòng 1 phút. Sau 5 phút chưa thấy email, hãy xem hộp thư rác hoặc tải lại trong mục Hợp đồng của tôi.'
  },
  {
    question: 'Đã trả tiền nhưng mạng bị ngắt thì sao?',
    answer: 'Hệ thống vẫn nhận kết quả trực tiếp từ cổng thanh toán và cấp giấy chứng nhận. Đừng thanh toán lại; hãy kiểm tra email hoặc gọi hotline.'
  },
  {
    question: 'Tôi có thể hủy hợp đồng và được hoàn phí không?',
    answer: 'Gửi yêu cầu qua hotline hoặc trong tài khoản. Nhân viên kiểm tra và hoàn phí theo quy tắc bảo hiểm của sản phẩm.'
  }
];

const formatVnd = (n) => `${Math.round(n).toLocaleString('vi-VN')} đ`;

export default function MainPage({ navigate }) {
  const [quickProduct, setQuickProduct] = useState('motorbike');
  const [vehicleTypes, setVehicleTypes] = useState(DEFAULT_VEHICLE_TYPES);
  const [travelPackages, setTravelPackages] = useState(DEFAULT_TRAVEL_PACKAGES);
  const [vatRate, setVatRate] = useState(10);
  const [minAnnualTotal, setMinAnnualTotal] = useState(60500);
  const [minTravelDaily, setMinTravelDaily] = useState(10000);
  const [faqs, setFaqs] = useState(DEFAULT_FAQS);

  const [selectedTypeId, setSelectedTypeId] = useState(DEFAULT_VEHICLE_TYPES[0].id);
  const [quickYears, setQuickYears] = useState(1);
  const [selectedTravelId, setSelectedTravelId] = useState(DEFAULT_TRAVEL_PACKAGES[0].id);
  const [quickTravelers, setQuickTravelers] = useState(2);
  const [quickDays, setQuickDays] = useState(3);
  const [lookupCode, setLookupCode] = useState('');

  useEffect(() => {
    let mounted = true;
    getMotorbikeProductApi()
      .then((res) => {
        if (!mounted) return;
        if (Array.isArray(res.vehicle_types) && res.vehicle_types.length > 0) {
          setVehicleTypes(res.vehicle_types);
          setSelectedTypeId(res.vehicle_types[0].id);
        }
        if (res.product) {
          if (typeof res.product.vat_rate === 'number') setVatRate(res.product.vat_rate);
          if (typeof res.product.min_annual_total === 'number') setMinAnnualTotal(res.product.min_annual_total);
          if (Array.isArray(res.product.faqs) && res.product.faqs.length > 0) setFaqs(res.product.faqs);
        }
      })
      .catch(() => {
        // Giu du lieu mac dinh khi backend chua bat
      });

    getTravelProductApi()
      .then((res) => {
        if (!mounted) return;
        if (Array.isArray(res.travel_packages) && res.travel_packages.length > 0) {
          setTravelPackages(res.travel_packages);
          setSelectedTravelId(res.travel_packages[0].id);
        }
        if (typeof res.product?.min_daily_price === 'number') {
          setMinTravelDaily(res.product.min_daily_price);
        }
      })
      .catch(() => {
        // Giu du lieu mac dinh
      });

    return () => {
      mounted = false;
    };
  }, []);

  const currentType = vehicleTypes.find((v) => v.id === selectedTypeId) || vehicleTypes[0];
  const quickBase = (currentType?.annual_price || 60000) * quickYears;
  const quickTotal = quickBase + Math.round(quickBase * (vatRate / 100));

  const currentTravelPkg = travelPackages.find((p) => p.id === selectedTravelId) || travelPackages[0];
  const quickTravelTotal = (currentTravelPkg?.daily_price || 10000) * quickTravelers * quickDays;

  const handleContinueBuy = (e) => {
    e.preventDefault();
    if (quickProduct === 'travel') {
      sessionStorage.setItem(
        'quote_draft',
        JSON.stringify({
          product_type: 'travel',
          travel_package_id: currentTravelPkg?.id,
          travelers_count: quickTravelers,
          trip_days: quickDays
        })
      );
      if (navigate) {
        navigate('/TinhPhi?product=travel');
      } else {
        window.location.href = '/TinhPhi?product=travel';
      }
      return;
    }

    sessionStorage.setItem(
      'quote_draft',
      JSON.stringify({
        product_type: 'motorbike',
        vehicle_type_id: currentType?.id,
        years: quickYears
      })
    );
    if (navigate) {
      navigate('/TinhPhi');
    } else {
      window.location.href = '/TinhPhi';
    }
  };

  const handleQuickLookup = (e) => {
    e.preventDefault();
    const trimmed = lookupCode.trim();
    const target = trimmed ? `/TraCuu?code=${encodeURIComponent(trimmed)}` : '/TraCuu';
    if (navigate) {
      navigate(target);
    } else {
      window.location.href = target;
    }
  };

  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '16px', lineHeight: 1.6, background: '#FFFFFF' }}>
      <Header active="home" />

      <section style={{ background: '#FFF6F0' }}>
        <div className="wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: '48px', alignItems: 'center', paddingTop: '64px', paddingBottom: '72px' }}>
          <div style={{ flex: '1 1 480px', minWidth: 0 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: '999px', background: '#FFFFFF', border: '1px solid #F6C9B3', color: '#9A370B', fontSize: '14px', fontWeight: 600 }}>
              Nhận giấy chứng nhận trong 5 phút
            </span>
            <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '44px', lineHeight: 1.18, color: '#2F2E33', margin: '20px 0 16px' }}>
              Mua bảo hiểm xe máy và du lịch <span style={{ color: '#B8430F' }}>ngay trên điện thoại</span>
            </h1>
            <p style={{ margin: '0 0 24px', fontSize: '18px', maxWidth: '540px' }}>
              Tính phí, thanh toán qua ví điện tử hoặc thẻ ATM, nhận giấy chứng nhận điện tử có mã QR qua email. Không cần gặp tư vấn viên.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 32px', display: 'flex', flexDirection: 'column', gap: '10px', color: '#3F3E43' }}>
              <li style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B8430F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Phí đúng biểu phí công bố, hiện rõ từng khoản trước khi trả
              </li>
              <li style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B8430F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Kiểm tra hiệu lực bất cứ lúc nào bằng mã QR
              </li>
              <li style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B8430F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Nhắc và tái tục trực tuyến khi sắp hết hạn
              </li>
            </ul>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <a className="btn" href="/TinhPhi">Tính phí ngay</a>
              <a className="btn-o" href="/TraCuu">Tra cứu giấy chứng nhận</a>
            </div>
          </div>

          <div style={{ flex: '1 1 400px', minWidth: 0, background: '#F4763F', borderRadius: '24px', padding: '28px', boxSizing: 'border-box' }}>
            <form className="card" onSubmit={handleContinueBuy} style={{ padding: '28px', border: 0, boxShadow: '0 16px 40px rgba(120, 40, 0, 0.18)', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '20px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>Tính phí nhanh</h2>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className={quickProduct === 'motorbike' ? 'seg-on' : 'seg'}
                  type="button"
                  onClick={() => setQuickProduct('motorbike')}
                >
                  Xe máy
                </button>
                <button
                  className={quickProduct === 'travel' ? 'seg-on' : 'seg'}
                  type="button"
                  onClick={() => setQuickProduct('travel')}
                >
                  Du lịch trong nước
                </button>
              </div>

              {quickProduct === 'motorbike' ? (
                <>
                  <label>
                    <span className="lbl">Loại xe</span>
                    <select
                      className="in"
                      value={currentType?.id ?? ''}
                      onChange={(e) => setSelectedTypeId(Number(e.target.value))}
                    >
                      {vehicleTypes.map((vt) => (
                        <option key={vt.id} value={vt.id}>{vt.name}</option>
                      ))}
                    </select>
                  </label>
                  <div>
                    <span className="lbl">Thời hạn</span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {[1, 2, 3].map((n) => (
                        <button
                          key={n}
                          className={quickYears === n ? 'seg-on' : 'seg'}
                          type="button"
                          onClick={() => setQuickYears(n)}
                        >
                          {n} năm
                        </button>
                      ))}
                    </div>
                  </div>
                  <div style={{ background: '#FFF6F0', borderRadius: '14px', padding: '16px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ color: '#3F3E43', fontWeight: 500 }}>Phí bảo hiểm</span>
                    <span>
                      <strong style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '28px', color: '#2F2E33' }}>{formatVnd(quickTotal)}</strong>
                      <span style={{ fontSize: '14px', color: '#6B6B6B' }}> /{quickYears === 1 ? 'năm' : `${quickYears} năm`}, đã gồm VAT</span>
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <label>
                    <span className="lbl">Gói bảo hiểm</span>
                    <select
                      className="in"
                      value={currentTravelPkg?.id ?? ''}
                      onChange={(e) => setSelectedTravelId(Number(e.target.value))}
                    >
                      {travelPackages.map((pkg) => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.name} ({formatVnd(pkg.daily_price)}/người/ngày)
                        </option>
                      ))}
                    </select>
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <label>
                      <span className="lbl">Số người (1–10)</span>
                      <input
                        className="in"
                        type="number"
                        min={1}
                        max={10}
                        value={quickTravelers}
                        onChange={(e) => setQuickTravelers(Math.min(10, Math.max(1, Number(e.target.value) || 1)))}
                      />
                    </label>
                    <label>
                      <span className="lbl">Số ngày (1–30)</span>
                      <input
                        className="in"
                        type="number"
                        min={1}
                        max={30}
                        value={quickDays}
                        onChange={(e) => setQuickDays(Math.min(30, Math.max(1, Number(e.target.value) || 1)))}
                      />
                    </label>
                  </div>
                  <div style={{ background: '#FFF6F0', borderRadius: '14px', padding: '16px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ color: '#3F3E43', fontWeight: 500 }}>Phí bảo hiểm</span>
                    <span>
                      <strong style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '28px', color: '#2F2E33' }}>{formatVnd(quickTravelTotal)}</strong>
                      <span style={{ fontSize: '14px', color: '#6B6B6B' }}> /{quickTravelers} người · {quickDays} ngày (0% VAT)</span>
                    </span>
                  </div>
                </>
              )}
              <a
                className="btn"
                href={quickProduct === 'travel' ? '/TinhPhi?product=travel' : '/TinhPhi'}
                onClick={handleContinueBuy}
                style={{ width: '100%' }}
              >
                Tiếp tục mua
              </a>
            </form>
          </div>
        </div>
      </section>

      <section id="san-pham" className="wrap" style={{ paddingTop: '72px', paddingBottom: '72px' }}>
        <h2 className="h2">Sản phẩm bảo hiểm</h2>
        <div className="bar" />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', marginTop: '32px' }}>
          <article className="card" style={{ flex: '1 1 420px', minWidth: 0, padding: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <span style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#FFF1E9', color: '#B8430F', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="5.5" cy="17" r="3.5" />
                  <circle cx="18.5" cy="17" r="3.5" />
                  <path d="M5.5 17h6l3-6h-4M15 6h3l2.2 7M9 11h3" />
                </svg>
              </span>
              <span style={{ padding: '4px 12px', borderRadius: '999px', background: '#2F2E33', color: '#FFFFFF', fontSize: '13px', fontWeight: 600 }}>Bắt buộc</span>
            </div>
            <h3 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '21px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>
              Bảo hiểm trách nhiệm dân sự chủ xe máy
            </h3>
            <p style={{ margin: 0 }}>
              Bồi thường thiệt hại về người và tài sản cho bên thứ ba do xe của bạn gây ra. Mỗi xe máy khi tham gia giao thông đều phải có.
            </p>
            <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>Về người: tối đa 150 triệu đồng/người/vụ</li>
              <li>Về tài sản: tối đa 50 triệu đồng/vụ</li>
              <li>Thời hạn 1 đến 3 năm</li>
            </ul>
            <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid #ECE9E6', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Từ <strong style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '22px', color: '#2F2E33' }}>{formatVnd(minAnnualTotal)}</strong>/năm</span>
              <a className="btn" href="/TinhPhi">Tính phí</a>
            </div>
          </article>

          <article className="card" style={{ flex: '1 1 420px', minWidth: 0, padding: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <span style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#FFF1E9', color: '#B8430F', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
                </svg>
              </span>
              <span style={{ padding: '4px 12px', borderRadius: '999px', background: '#F5F5F5', color: '#3F3E43', fontSize: '13px', fontWeight: 600 }}>Tự nguyện</span>
            </div>
            <h3 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '21px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>
              Bảo hiểm du lịch trong nước
            </h3>
            <p style={{ margin: 0 }}>
              Chi trả chi phí y tế và tai nạn trong chuyến đi. Mua một lần cho cả nhóm, mỗi người có giấy chứng nhận riêng.
            </p>
            <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>Hai gói: Cơ bản và Nâng cao</li>
              <li>Tối đa 10 người, 30 ngày mỗi đơn</li>
              <li>Không chịu thuế GTGT</li>
            </ul>
            <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid #ECE9E6', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Từ <strong style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '22px', color: '#2F2E33' }}>{formatVnd(minTravelDaily)}</strong>/người/ngày</span>
              <a className="btn" href="/TinhPhi?product=travel">Tính phí</a>
            </div>
          </article>
        </div>
      </section>

      <section style={{ background: '#F5F5F5' }}>
        <div className="wrap" style={{ paddingTop: '72px', paddingBottom: '72px' }}>
          <h2 className="h2">Mua bảo hiểm trong 3 bước</h2>
          <div className="bar" />
          <ol style={{ listStyle: 'none', padding: 0, margin: '32px 0 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
            <li className="card" style={{ padding: '28px', border: 0 }}>
              <span style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#F4763F', color: '#2F2E33', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '20px' }}>1</span>
              <h3 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '19px', color: '#2F2E33', margin: '16px 0 8px' }}>Tính phí</h3>
              <p style={{ margin: 0 }}>Chọn sản phẩm, nhập thông tin xe hoặc chuyến đi. Phí hiện ngay, có chi tiết từng khoản.</p>
            </li>
            <li className="card" style={{ padding: '28px', border: 0 }}>
              <span style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#F4763F', color: '#2F2E33', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '20px' }}>2</span>
              <h3 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '19px', color: '#2F2E33', margin: '16px 0 8px' }}>Thanh toán</h3>
              <p style={{ margin: 0 }}>Trả qua ví MoMo hoặc VNPay. Đơn được giữ 30 phút để bạn hoàn tất.</p>
            </li>
            <li className="card" style={{ padding: '28px', border: 0 }}>
              <span style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#F4763F', color: '#2F2E33', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: '20px' }}>3</span>
              <h3 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '19px', color: '#2F2E33', margin: '16px 0 8px' }}>Nhận giấy chứng nhận</h3>
              <p style={{ margin: 0 }}>File PDF có mã QR được gửi qua email và lưu trong mục Hợp đồng của tôi.</p>
            </li>
          </ol>
        </div>
      </section>

      <section style={{ background: '#B8430F', color: '#FFFFFF' }}>
        <div className="wrap" style={{ paddingTop: '56px', paddingBottom: '56px', display: 'flex', flexWrap: 'wrap', gap: '24px 48px', alignItems: 'center' }}>
          <div style={{ flex: '1 1 420px', minWidth: 0 }}>
            <h2 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 700, fontSize: '28px', margin: '0 0 8px', color: '#FFFFFF' }}>
              Kiểm tra giấy chứng nhận còn hiệu lực
            </h2>
            <p style={{ margin: 0, color: '#FFFFFF' }}>
              Nhập số giấy chứng nhận hoặc quét mã QR in trên đó. Thông tin cá nhân được che bớt.
            </p>
          </div>
          <form onSubmit={handleQuickLookup} style={{ flex: '1 1 440px', minWidth: 0, display: 'flex', flexWrap: 'wrap', gap: '12px' }} action="/TraCuu">
            <label style={{ flex: '1 1 260px' }}>
              <span style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Số giấy chứng nhận</span>
              <input
                className="in"
                style={{ borderColor: '#FFFFFF' }}
                placeholder="Ví dụ: ABC-XM-27-000142"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
              />
            </label>
            <a
              href="/TraCuu"
              onClick={handleQuickLookup}
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: '48px', padding: '0 28px', borderRadius: '999px', background: '#FFFFFF', color: '#B8430F', fontWeight: 700, textDecoration: 'none' }}
            >
              Tra cứu
            </a>
          </form>
        </div>
      </section>

      <section id="hoi-dap" className="wrap" style={{ paddingTop: '72px', paddingBottom: '80px', maxWidth: '920px' }}>
        <h2 className="h2">Câu hỏi thường gặp</h2>
        <div className="bar" />
        <div style={{ marginTop: '28px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {faqs.map((item, idx) => (
            <details key={item.question} className="card" style={{ padding: '20px 24px' }} open={idx === 0}>
              <summary style={{ fontWeight: 700, color: '#2F2E33', fontSize: '17px' }}>
                {item.question}
              </summary>
              <p style={{ margin: '12px 0 0' }}>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
