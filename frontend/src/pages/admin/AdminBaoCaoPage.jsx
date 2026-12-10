import React from 'react';
import AdminNav from '../../components/layout/AdminNav';

const XS = [70, 182, 294, 406, 518, 610];
const calcY = (v) => (220 - (v / 60) * 200).toFixed(1);
const XM = [18.2, 24.6, 31.0, 36.4, 42.8, 47.1];
const DL = [9.5, 16.3, 22.8, 38.9, 46.3, 49.3];

const LINE_XM = XM.map((v, i) => `${XS[i]},${calcY(v)}`).join(' ');
const LINE_DL = DL.map((v, i) => `${XS[i]},${calcY(v)}`).join(' ');
const DOTS_XM = XM.map((v, i) => `M${XS[i] - 4.5} ${calcY(v)}a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0`).join('');
const DOTS_DL = DL.map((v, i) => `M${XS[i] - 4.5} ${calcY(v)}a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0`).join('');

const AGES = [
  ['0–17', 96],
  ['18–60', 512],
  ['61–70', 58],
  ['71–80', 14]
].map(([label, n]) => ({ label, n, w: ((n / 512) * 100).toFixed(1) }));

export default function AdminBaoCaoPage() {
  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '15px', lineHeight: 1.5, background: '#F4F3F1', display: 'flex', flexWrap: 'wrap', minHeight: '100vh' }}>
      <div style={{ flex: '1 1 248px', background: '#2B2A2F' }}>
        <AdminNav active="baocao" />
      </div>

      <main style={{ flex: '999 1 560px', minWidth: 0, padding: '28px 32px 48px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <header style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '24px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>
              Thống kê và báo cáo
            </h1>
            <p className="sub">Tháng 08/2027 so với tháng 07/2027 · dữ liệu mẫu</p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              Kỳ{' '}
              <select className="in">
                <option>Tháng 08/2027</option>
                <option>Quý 3/2027</option>
                <option>Năm 2027</option>
              </select>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              So với{' '}
              <select className="in">
                <option>Tháng 07/2027</option>
                <option>Cùng kỳ năm trước</option>
              </select>
            </label>
            <button className="btn-o" type="button">Xuất Excel</button>
            <button className="btn-o" type="button">Xuất PDF</button>
          </div>
        </header>

        <section aria-label="Chỉ số tháng" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '16px' }}>
          <div className="card" style={{ padding: '18px' }}>
            <p className="kl">Doanh thu</p>
            <p className="kv">96,4 tr đ</p>
            <p className="up">▲ 8,2% so với T07</p>
          </div>
          <div className="card" style={{ padding: '18px' }}>
            <p className="kl">Hợp đồng mới</p>
            <p className="kv">812</p>
            <p className="up">▲ 6,1% so với T07</p>
          </div>
          <div className="card" style={{ padding: '18px' }}>
            <p className="kl">Phí bình quân mỗi hợp đồng</p>
            <p className="kv">118.700 đ</p>
            <p className="kl">Xe máy 79.800 · Du lịch 222.100</p>
          </div>
          <div className="card" style={{ padding: '18px' }}>
            <p className="kl">Tỉ lệ tái tục xe máy</p>
            <p className="kv">45,0%</p>
            <p className="kl">54 trên 120 hợp đồng hết hạn</p>
          </div>
          <div className="card" style={{ padding: '18px' }}>
            <p className="kl">Hủy và hoàn phí</p>
            <p className="kv">5</p>
            <p className="kl">Đã hoàn 330.000 đ</p>
          </div>
        </section>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
          <section className="card" style={{ flex: '2 1 560px', minWidth: 0, padding: '20px 22px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start' }}>
              <div>
                <h2 className="ct">Doanh thu 6 tháng</h2>
                <p className="sub">Triệu đồng</p>
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <span className="lg"><span className="sw" style={{ background: '#F4763F' }} />Xe máy</span>
                <span className="lg"><span className="sw" style={{ background: '#3D4F66' }} />Du lịch</span>
              </div>
            </div>

            <svg
              viewBox="0 0 640 260"
              role="img"
              aria-label="Doanh thu xe máy tăng từ 18,2 lên 47,1 triệu; du lịch tăng từ 9,5 lên 49,3 triệu, từ tháng 3 đến tháng 8 năm 2027"
              style={{ display: 'block', width: '100%', height: 'auto', marginTop: '12px' }}
            >
              <g stroke="#ECE9E6" strokeWidth="1">
                <line x1="40" x2="630" y1="20" y2="20" />
                <line x1="40" x2="630" y1="86.7" y2="86.7" />
                <line x1="40" x2="630" y1="153.3" y2="153.3" />
              </g>
              <line x1="40" x2="630" y1="220" y2="220" stroke="#ABA8A4" strokeWidth="1" />
              <g fontFamily="Roboto, Arial, sans-serif" fontSize="12" fill="#6B6B6B" textAnchor="end">
                <text x="32" y="24">60</text>
                <text x="32" y="90.7">40</text>
                <text x="32" y="157.3">20</text>
                <text x="32" y="224">0</text>
              </g>
              <g fontFamily="Roboto, Arial, sans-serif" fontSize="12" fill="#6B6B6B" textAnchor="middle">
                <text x="70" y="244">T03</text>
                <text x="182" y="244">T04</text>
                <text x="294" y="244">T05</text>
                <text x="406" y="244">T06</text>
                <text x="518" y="244">T07</text>
                <text x="610" y="244">T08</text>
              </g>
              <polyline points={LINE_XM} fill="none" stroke="#F4763F" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
              <polyline points={LINE_DL} fill="none" stroke="#3D4F66" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
              <path d={DOTS_XM} fill="#F4763F" stroke="#FFFFFF" strokeWidth="2" />
              <path d={DOTS_DL} fill="#3D4F66" stroke="#FFFFFF" strokeWidth="2" />
            </svg>
            <p className="sub" style={{ marginTop: '6px' }}>Du lịch vượt xe máy từ tháng 06 nhờ mùa hè; xe máy tăng đều nhờ tái tục.</p>
          </section>

          <section className="card" style={{ flex: '1 1 320px', minWidth: 0, padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <h2 className="ct">Tái tục xe máy tháng 08</h2>
              <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Hết hạn trong tháng</span><strong style={{ color: '#2F2E33' }}>120</strong>
                  </div>
                  <div className="hb"><div style={{ width: '100%', height: '10px', borderRadius: '5px', background: '#ABA8A4' }} /></div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Tái tục sau nhắc 30 ngày</span><strong style={{ color: '#2F2E33' }}>38</strong>
                  </div>
                  <div className="hb"><div style={{ width: '31.7%', height: '10px', borderRadius: '5px', background: '#F4763F' }} /></div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Tái tục sau nhắc 7 ngày</span><strong style={{ color: '#2F2E33' }}>16</strong>
                  </div>
                  <div className="hb"><div style={{ width: '13.3%', height: '10px', borderRadius: '5px', background: '#F4763F' }} /></div>
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #EFEDEA', paddingTop: '16px' }}>
              <h2 className="ct">Khách mua bằng thiết bị</h2>
              <div style={{ display: 'flex', height: '14px', borderRadius: '7px', overflow: 'hidden', marginTop: '12px' }}>
                <div style={{ width: '78%', background: '#F4763F' }} />
                <div style={{ width: '22%', background: '#3D4F66' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginTop: '8px' }}>
                <span>Điện thoại <strong style={{ color: '#2F2E33' }}>78%</strong></span>
                <span>Máy tính <strong style={{ color: '#2F2E33' }}>22%</strong></span>
              </div>
            </div>
          </section>
        </div>

        <section className="card" style={{ padding: '20px 0 6px' }}>
          <div style={{ padding: '0 22px 12px' }}>
            <h2 className="ct">Theo sản phẩm</h2>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ paddingLeft: '22px' }}>Sản phẩm</th>
                  <th style={{ textAlign: 'right' }}>Hợp đồng</th>
                  <th style={{ textAlign: 'right' }}>Doanh thu</th>
                  <th style={{ textAlign: 'right' }}>Phí bình quân</th>
                  <th style={{ textAlign: 'right' }}>Tỉ trọng</th>
                  <th style={{ textAlign: 'right' }}>So với T07</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ paddingLeft: '22px', fontWeight: 600, color: '#2F2E33' }}>Xe máy (TNDS)</td>
                  <td style={{ textAlign: 'right' }}>590</td>
                  <td style={{ textAlign: 'right' }}>47,1 tr đ</td>
                  <td style={{ textAlign: 'right' }}>79.800 đ</td>
                  <td style={{ textAlign: 'right' }}>48,9%</td>
                  <td style={{ textAlign: 'right', color: '#17663A' }}>▲ 10,0%</td>
                </tr>
                <tr>
                  <td style={{ paddingLeft: '22px', fontWeight: 600, color: '#2F2E33' }}>Du lịch trong nước</td>
                  <td style={{ textAlign: 'right' }}>222</td>
                  <td style={{ textAlign: 'right' }}>49,3 tr đ</td>
                  <td style={{ textAlign: 'right' }}>222.100 đ</td>
                  <td style={{ textAlign: 'right' }}>51,1%</td>
                  <td style={{ textAlign: 'right', color: '#17663A' }}>▲ 6,5%</td>
                </tr>
                <tr style={{ background: '#FAF9F7' }}>
                  <td style={{ paddingLeft: '22px', fontWeight: 700, color: '#2F2E33' }}>Tổng</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>812</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>96,4 tr đ</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>118.700 đ</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>100%</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: '#17663A' }}>▲ 8,2%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
          <section className="card" style={{ flex: '1 1 360px', minWidth: 0, padding: '20px 22px' }}>
            <h2 className="ct">Người được bảo hiểm du lịch theo tuổi</h2>
            <p className="sub">680 người trong 222 hợp đồng</p>
            <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {AGES.map((a) => (
                <div key={a.label} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px' }}>
                  <span style={{ flex: '0 0 64px' }}>{a.label}</span>
                  <div style={{ flex: '1 1 auto', height: '18px', background: '#F7F6F4', borderRadius: '4px' }}>
                    <div style={{ width: `${a.w}%`, height: '18px', borderRadius: '4px', background: '#3D4F66' }} />
                  </div>
                  <strong style={{ flex: '0 0 40px', textAlign: 'right', color: '#2F2E33' }}>{a.n}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="card" style={{ flex: '1 1 360px', minWidth: 0, padding: '20px 22px' }}>
            <h2 className="ct">Báo cáo định kỳ</h2>
            <ul style={{ listStyle: 'none', margin: '12px 0 0', padding: 0 }}>
              <li style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid #EFEDEA' }}>
                <span>
                  <strong style={{ color: '#2F2E33', display: 'block' }}>Doanh thu theo sản phẩm</strong>
                  <span className="sub">Excel · gửi ngày 1 hằng tháng cho phòng Kinh doanh online</span>
                </span>
                <a className="btn-o" href="#" style={{ minHeight: '34px' }}>Tải</a>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid #EFEDEA' }}>
                <span>
                  <strong style={{ color: '#2F2E33', display: 'block' }}>Đối soát thanh toán tháng</strong>
                  <span className="sub">Excel · gửi phòng Kế toán</span>
                </span>
                <a className="btn-o" href="#" style={{ minHeight: '34px' }}>Tải</a>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '10px 0' }}>
                <span>
                  <strong style={{ color: '#2F2E33', display: 'block' }}>Hủy và hoàn phí</strong>
                  <span className="sub">PDF · lưu hồ sơ</span>
                </span>
                <a className="btn-o" href="#" style={{ minHeight: '34px' }}>Tải</a>
              </li>
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}
