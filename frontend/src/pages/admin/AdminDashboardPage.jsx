import React from 'react';
import AdminNav from '../../components/layout/AdminNav';

const TOTALS = [2.4, 2.9, 3.1, 2.7, 3.6, 4.2, 3.8, 2.9, 3.0, 3.3, 3.5, 3.9, 4.4, 2.6, 2.32];
const SHARES = [0.52, 0.48, 0.5, 0.55, 0.47, 0.44, 0.46, 0.53, 0.51, 0.5, 0.49, 0.47, 0.45, 0.52, 0.5];
const px = (v) => Math.round((v / 5) * 200);
const fmt = (v) => v.toFixed(2).replace('.', ',');

const GRID_LINES = [1, 2, 3, 4, 5].map((v) => ({ b: v * 40 }));
const DAYS = TOTALS.map((t, i) => ({
  label: String(i + 1).padStart(2, '0'),
  xm: px(t * SHARES[i]),
  dl: px(t * (1 - SHARES[i])),
  tip: `${i + 1}/09: ${fmt(t)} tr đ (xe máy ${fmt(t * SHARES[i])}, du lịch ${fmt(t * (1 - SHARES[i]))})`
}));

const FUNNEL = [
  { label: 'Báo giá', n: '1.296', p: '100%', w: 100 },
  { label: 'Tạo đơn', n: '538', p: '41,5%', w: 41.5 },
  { label: 'Thanh toán thành công', n: '412', p: '31,8%', w: 31.8 },
  { label: 'Đã gửi GCN', n: '412', p: '31,8%', w: 31.8 }
];

const ORDERS = [
  { id: 'DH-270915-00142', name: 'Lê Minh Khoa', product: 'Xe máy · 59X1-234.56', amount: '66.000 đ', gate: 'MoMo', status: 'Đã cấp GCN', cls: 'ok', time: '09:42' },
  { id: 'DH-270915-00141', name: 'Trần Thị Mai', product: 'Du lịch · Đà Lạt, 3 người', amount: '264.000 đ', gate: 'VNPay', status: 'Đã cấp GCN', cls: 'ok', time: '09:31' },
  { id: 'DH-270915-00140', name: 'Phạm Văn Hùng', product: 'Xe máy · 51H2-118.07', amount: '132.000 đ', gate: 'MoMo', status: 'Chờ thanh toán', cls: 'wait', time: '09:28' },
  { id: 'DH-270915-00139', name: 'Đỗ Ngọc Ánh', product: 'Du lịch · Phú Quốc, 2 người', amount: '176.000 đ', gate: 'VNPay', status: 'Thanh toán thất bại', cls: 'bad', time: '09:12' },
  { id: 'DH-270915-00138', name: 'Võ Thành Long', product: 'Xe máy · 43C1-552.19', amount: '60.500 đ', gate: 'MoMo', status: 'Đã cấp GCN', cls: 'ok', time: '08:57' },
  { id: 'DH-270914-00137', name: 'Bùi Thu Trang', product: 'Xe máy · 29K1-301.44', amount: '66.000 đ', gate: 'MoMo', status: 'Chờ hoàn phí', cls: 'info', time: '14/09 20:15' }
];

export default function AdminDashboardPage() {
  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '15px', lineHeight: 1.5, background: '#F4F3F1', display: 'flex', flexWrap: 'wrap', minHeight: '100vh' }}>
      <div style={{ flex: '1 1 248px', background: '#2B2A2F' }}>
        <AdminNav active="dashboard" />
      </div>

      <main style={{ flex: '999 1 560px', minWidth: 0, padding: '28px 32px 48px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <header style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '24px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>
              Tổng quan bán hàng online
            </h1>
            <p className="sub">Cập nhật lúc 10:15 ngày 15/09/2027</p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <span className="chip info">Môi trường thử · dữ liệu mẫu</span>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              Kỳ{' '}
              <select className="in">
                <option>01/09 – 15/09/2027</option>
                <option>Tháng 08/2027</option>
                <option>7 ngày gần nhất</option>
              </select>
            </label>
            <button className="btn-o" type="button">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
              </svg>
              Xuất Excel
            </button>
          </div>
        </header>

        <section aria-label="Chỉ số chính" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
          <div className="card" style={{ padding: '18px' }}>
            <p className="kl">Doanh thu (gồm VAT)</p>
            <p className="kv">48,62 tr đ</p>
            <p className="up">▲ 12,4% so với kỳ trước</p>
          </div>
          <div className="card" style={{ padding: '18px' }}>
            <p className="kl">Đơn đã thanh toán</p>
            <p className="kv">412</p>
            <p className="up">▲ 9,6% so với kỳ trước</p>
          </div>
          <div className="card" style={{ padding: '18px' }}>
            <p className="kl">Báo giá thành đơn</p>
            <p className="kv">31,8%</p>
            <p className="up">▲ 2,1 điểm</p>
          </div>
          <div className="card" style={{ padding: '18px' }}>
            <p className="kl">Thanh toán thất bại</p>
            <p className="kv">4,2%</p>
            <p className="up">▼ 0,8 điểm (tốt hơn)</p>
          </div>
          <div className="card" style={{ padding: '18px', borderColor: '#BFE3CC' }}>
            <p className="kl">Đã trả tiền, chưa có GCN</p>
            <p className="kv" style={{ color: '#17663A' }}>0</p>
            <p className="kl">Cấp GCN trung bình sau 38 giây</p>
          </div>
          <div className="card" style={{ padding: '18px' }}>
            <p className="kl">Hết hạn trong 30 ngày</p>
            <p className="kv">46</p>
            <p className="kl">Đã tái tục 9 (19,6%)</p>
          </div>
        </section>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
          <section className="card" style={{ flex: '2 1 560px', minWidth: 0, padding: '20px 22px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start' }}>
              <div>
                <h2 className="ct">Doanh thu theo ngày</h2>
                <p className="sub">Triệu đồng, gồm VAT</p>
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <span className="lg"><span className="sw" style={{ background: '#F4763F' }} />Xe máy</span>
                <span className="lg"><span className="sw" style={{ background: '#3D4F66' }} />Du lịch</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginTop: '20px' }}>
              <div aria-hidden="true" style={{ width: '30px', height: '200px', display: 'flex', flexDirection: 'column-reverse', justifyContent: 'space-between', fontSize: '11.5px', color: '#6B6B6B', textAlign: 'right', lineHeight: 1, transform: 'translateY(5px)' }}>
                <span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>
              </div>
              <div style={{ flex: '1 1 auto', position: 'relative', height: '200px', borderBottom: '1px solid #ABA8A4' }}>
                {GRID_LINES.map((g) => (
                  <div key={g.b} style={{ position: 'absolute', left: 0, right: 0, bottom: `${g.b}px`, borderTop: '1px dashed #E7E4E0' }} />
                ))}
                <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'flex-end', gap: '8px', padding: '0 4px' }}>
                  {DAYS.map((d) => (
                    <div key={d.label} title={d.tip} style={{ flex: '1 1 0', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                      <div style={{ height: `${d.dl}px`, background: '#3D4F66', borderRadius: '4px 4px 0 0' }} />
                      <div style={{ height: `${d.xm}px`, background: '#F4763F', borderTop: '1px solid #FFFFFF' }} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div aria-hidden="true" style={{ display: 'flex', gap: '8px', padding: '6px 4px 0 42px' }}>
              {DAYS.map((d) => (
                <span key={d.label} style={{ flex: '1 1 0', textAlign: 'center', fontSize: '11.5px', color: '#6B6B6B' }}>{d.label}</span>
              ))}
            </div>
            <p className="sub" style={{ marginTop: '10px' }}>Tháng 09/2027. Cao nhất ngày 13/09: 4,4 tr đ.</p>
          </section>

          <section className="card" style={{ flex: '1 1 320px', minWidth: 0, padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <h2 className="ct">Theo sản phẩm</h2>
              <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                    <span style={{ color: '#2F2E33', fontWeight: 600 }}>Xe máy (TNDS)</span>
                    <span>23,72 tr · 300 đơn</span>
                  </div>
                  <div style={{ height: '10px', borderRadius: '5px', background: '#F1EFEC', marginTop: '6px' }}>
                    <div style={{ width: '48.8%', height: '10px', borderRadius: '5px', background: '#F4763F' }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                    <span style={{ color: '#2F2E33', fontWeight: 600 }}>Du lịch trong nước</span>
                    <span>24,90 tr · 112 đơn</span>
                  </div>
                  <div style={{ height: '10px', borderRadius: '5px', background: '#F1EFEC', marginTop: '6px' }}>
                    <div style={{ width: '51.2%', height: '10px', borderRadius: '5px', background: '#3D4F66' }} />
                  </div>
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #EFEDEA', paddingTop: '16px' }}>
              <h2 className="ct">Cổng thanh toán</h2>
              <table className="tbl" style={{ marginTop: '10px' }}>
                <thead>
                  <tr>
                    <th style={{ paddingLeft: 0 }}>Cổng</th>
                    <th>Giao dịch</th>
                    <th>Thành công</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ paddingLeft: 0, fontWeight: 600 }}>MoMo</td>
                    <td>268</td>
                    <td>97,0%</td>
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: 0, fontWeight: 600 }}>VNPay</td>
                    <td>162</td>
                    <td>93,8%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
          <section className="card" style={{ flex: '1 1 420px', minWidth: 0, padding: '20px 22px' }}>
            <h2 className="ct">Phễu chuyển đổi</h2>
            <p className="sub">Từ báo giá đến khi khách nhận giấy chứng nhận</p>
            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {FUNNEL.map((f) => (
                <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px' }}>
                  <span style={{ flex: '0 0 150px', color: '#3F3E43' }}>{f.label}</span>
                  <div style={{ flex: '1 1 auto', height: '26px', background: '#F7F6F4', borderRadius: '6px' }}>
                    <div style={{ width: `${f.w}%`, height: '26px', borderRadius: '6px', background: '#F4763F' }} />
                  </div>
                  <span style={{ flex: '0 0 92px', textAlign: 'right' }}>
                    <strong style={{ color: '#2F2E33' }}>{f.n}</strong> <span style={{ color: '#6B6B6B' }}>{f.p}</span>
                  </span>
                </div>
              ))}
            </div>
            <p className="sub" style={{ marginTop: '14px' }}>108 đơn hết hạn hoặc chưa thanh toán · 18 giao dịch thất bại</p>
          </section>

          <section className="card" style={{ flex: '1 1 360px', minWidth: 0, padding: '20px 22px' }}>
            <h2 className="ct">Cần xử lý</h2>
            <ul style={{ listStyle: 'none', margin: '12px 0 0', padding: 0, display: 'flex', flexDirection: 'column' }}>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '12px 0', borderBottom: '1px solid #EFEDEA' }}>
                <span className="chip bad">Cao</span>
                <span style={{ flex: '1 1 auto' }}>
                  <strong style={{ color: '#2F2E33' }}>2 IPN sai chữ ký đã bị từ chối</strong>
                  <br />
                  <span className="sub">14/09 21:03 · MoMo</span>
                </span>
                <a href="#" style={{ fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}>Xem</a>
              </li>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '12px 0', borderBottom: '1px solid #EFEDEA' }}>
                <span className="chip wait">Vừa</span>
                <span style={{ flex: '1 1 auto' }}>
                  <strong style={{ color: '#2F2E33' }}>1 giao dịch lệch khi đối soát</strong>
                  <br />
                  <span className="sub">Ngày 14/09 · 66.000 đ</span>
                </span>
                <a href="/AdminDoiSoat" style={{ fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}>Xử lý</a>
              </li>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '12px 0', borderBottom: '1px solid #EFEDEA' }}>
                <span className="chip wait">Vừa</span>
                <span style={{ flex: '1 1 auto' }}>
                  <strong style={{ color: '#2F2E33' }}>3 đề nghị hủy chờ duyệt</strong>
                  <br />
                  <span className="sub">Cũ nhất gửi lúc 14/09 16:20</span>
                </span>
                <a href="/AdminDonHang" style={{ fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}>Duyệt</a>
              </li>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '12px 0' }}>
                <span className="chip info">Thấp</span>
                <span style={{ flex: '1 1 auto' }}>
                  <strong style={{ color: '#2F2E33' }}>Bản nháp biểu phí DL-2027.2 chờ duyệt</strong>
                  <br />
                  <span className="sub">Hiệu lực dự kiến 01/10/2027</span>
                </span>
                <a href="/AdminBieuPhi" style={{ fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}>Mở</a>
              </li>
            </ul>
          </section>

          <section className="card" style={{ flex: '1 1 280px', minWidth: 0, padding: '20px 22px' }}>
            <h2 className="ct">Tái tục xe máy</h2>
            <p className="sub">Hợp đồng hết hạn trong 30 ngày tới</p>
            <p style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 700, fontSize: '34px', color: '#2F2E33', margin: '12px 0 4px' }}>46</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px', fontSize: '14px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Đã gửi nhắc lần 1 (30 ngày)</span>
                  <strong style={{ color: '#2F2E33' }}>46</strong>
                </div>
                <div style={{ height: '8px', borderRadius: '4px', background: '#F1EFEC', marginTop: '5px' }}>
                  <div style={{ width: '100%', height: '8px', borderRadius: '4px', background: '#ABA8A4' }} />
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Đã gửi nhắc lần 2 (7 ngày)</span>
                  <strong style={{ color: '#2F2E33' }}>12</strong>
                </div>
                <div style={{ height: '8px', borderRadius: '4px', background: '#F1EFEC', marginTop: '5px' }}>
                  <div style={{ width: '26%', height: '8px', borderRadius: '4px', background: '#ABA8A4' }} />
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Đã tái tục</span>
                  <strong style={{ color: '#2F2E33' }}>9 · 19,6%</strong>
                </div>
                <div style={{ height: '8px', borderRadius: '4px', background: '#F1EFEC', marginTop: '5px' }}>
                  <div style={{ width: '19.6%', height: '8px', borderRadius: '4px', background: '#F4763F' }} />
                </div>
              </div>
            </div>
          </section>
        </div>

        <section className="card" style={{ padding: '20px 0 8px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px', alignItems: 'center', padding: '0 22px 14px' }}>
            <h2 className="ct">Đơn hàng mới nhất</h2>
            <a href="/AdminDonHang" style={{ fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}>Xem tất cả đơn</a>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ paddingLeft: '22px' }}>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Sản phẩm</th>
                  <th style={{ textAlign: 'right' }}>Số tiền</th>
                  <th>Cổng</th>
                  <th>Trạng thái</th>
                  <th>Thời gian</th>
                </tr>
              </thead>
              <tbody>
                {ORDERS.map((o) => (
                  <tr key={o.id}>
                    <td style={{ paddingLeft: '22px' }}>
                      <a href="/AdminChiTietDon" style={{ fontWeight: 600, textDecoration: 'none' }}>{o.id}</a>
                    </td>
                    <td>{o.name}</td>
                    <td>{o.product}</td>
                    <td style={{ textAlign: 'right', color: '#2F2E33', fontWeight: 600 }}>{o.amount}</td>
                    <td>{o.gate}</td>
                    <td><span className={`chip ${o.cls}`}>{o.status}</span></td>
                    <td style={{ color: '#6B6B6B' }}>{o.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
