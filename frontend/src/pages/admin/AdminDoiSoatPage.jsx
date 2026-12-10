import React from 'react';
import AdminNav from '../../components/layout/AdminNav';

const HISTORY = [
  { day: '14/09/2027', count: '23 giao dịch', status: 'Lệch 1', cls: 'bad' },
  { day: '13/09/2027', count: '38 giao dịch', status: 'Khớp', cls: 'ok' },
  { day: '12/09/2027', count: '33 giao dịch', status: 'Khớp', cls: 'ok' },
  { day: '11/09/2027', count: '29 giao dịch', status: 'Khớp', cls: 'ok' },
  { day: '10/09/2027', count: '27 giao dịch', status: 'Đã xử lý lệch', cls: 'muted' },
  { day: '09/09/2027', count: '25 giao dịch', status: 'Khớp', cls: 'ok' },
  { day: '08/09/2027', count: '24 giao dịch', status: 'Khớp', cls: 'ok' }
];

export default function AdminDoiSoatPage() {
  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '15px', lineHeight: 1.5, background: '#F4F3F1', display: 'flex', flexWrap: 'wrap', minHeight: '100vh' }}>
      <div style={{ flex: '1 1 248px', background: '#2B2A2F' }}>
        <AdminNav active="doisoat" />
      </div>

      <main style={{ flex: '999 1 560px', minWidth: 0, padding: '28px 32px 48px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <header style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '24px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>
              Đối soát thanh toán
            </h1>
            <p className="sub">So giao dịch trong hệ thống với file giao dịch của cổng thanh toán. Tự chạy lúc 01:00 hằng ngày.</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              Ngày <input className="in" defaultValue="14/09/2027" style={{ width: '130px' }} />
            </label>
            <select className="in" aria-label="Cổng thanh toán">
              <option>Tất cả cổng</option>
              <option>MoMo</option>
              <option>VNPay</option>
            </select>
            <button className="btn-o" type="button">Chạy lại đối soát</button>
            <button className="btn-o" type="button">Xuất Excel</button>
          </div>
        </header>

        <section aria-label="Kết quả ngày 14/09/2027" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div className="card" style={{ padding: '18px' }}>
            <p className="kl">Hệ thống ghi nhận</p>
            <p className="kv">22 giao dịch</p>
            <p className="kl">2.534.000 đ</p>
          </div>
          <div className="card" style={{ padding: '18px' }}>
            <p className="kl">Cổng thanh toán báo</p>
            <p className="kv">23 giao dịch</p>
            <p className="kl">2.600.000 đ</p>
          </div>
          <div className="card" style={{ padding: '18px' }}>
            <p className="kl">Khớp</p>
            <p className="kv" style={{ color: '#17663A' }}>22</p>
            <p className="kl">Số tiền và trạng thái trùng nhau</p>
          </div>
          <div className="card" style={{ padding: '18px', borderColor: '#F2C3BD', background: '#FFFBFA' }}>
            <p className="kl">Lệch cần xử lý</p>
            <p className="kv" style={{ color: '#A8251B' }}>1</p>
            <p className="kl">66.000 đ</p>
          </div>
        </section>

        <section className="card" style={{ padding: '20px 0 6px' }}>
          <div style={{ padding: '0 22px 12px' }}>
            <h2 className="ct">Giao dịch lệch</h2>
            <p className="sub">Tiền đã về tài khoản nhưng đơn không ghi nhận, hoặc ngược lại</p>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ paddingLeft: '22px' }}>Mã giao dịch cổng</th>
                  <th>Mã đơn</th>
                  <th>Cổng báo</th>
                  <th>Hệ thống</th>
                  <th>Nguyên nhân có thể</th>
                  <th>Xử lý</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ paddingLeft: '22px' }}>
                    <span className="mono">MOMO-3141592</span>
                    <br />
                    <span className="sub">MoMo · 22:47 14/09</span>
                  </td>
                  <td>
                    <a href="/AdminChiTietDon" style={{ fontWeight: 600, textDecoration: 'none' }}>DH-270914-00134</a>
                    <br />
                    <span className="sub">Hà Gia Huy · 61B1-205.33</span>
                  </td>
                  <td>
                    <span className="chip ok">Thành công</span>
                    <br />
                    <span className="sub">66.000 đ</span>
                  </td>
                  <td>
                    <span className="chip muted">Hết hạn</span>
                    <br />
                    <span className="sub">66.000 đ · hết hạn lúc 22:45</span>
                  </td>
                  <td style={{ whiteSpace: 'normal', minWidth: '240px' }}>
                    Khách trả tiền sau khi đơn hết hạn 2 phút; IPN đến khi đơn đã đóng nên không được xử lý.
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <button className="btn" type="button">Xác nhận và cấp GCN</button>
                      <button className="btn-o" type="button">Hoàn tiền cho khách</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'flex-start' }}>
          <section className="card" style={{ flex: '3 1 480px', minWidth: 0, padding: '20px 0 6px' }}>
            <div style={{ padding: '0 22px 12px' }}>
              <h2 className="ct">Theo cổng thanh toán</h2>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="tbl">
                <thead>
                  <tr>
                    <th style={{ paddingLeft: '22px' }}>Cổng</th>
                    <th style={{ textAlign: 'right' }}>Hệ thống</th>
                    <th style={{ textAlign: 'right' }}>Cổng báo</th>
                    <th style={{ textAlign: 'right' }}>Khớp</th>
                    <th style={{ textAlign: 'right' }}>Lệch</th>
                    <th style={{ textAlign: 'right' }}>Tiền lệch</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ paddingLeft: '22px', fontWeight: 600 }}>MoMo</td>
                    <td style={{ textAlign: 'right' }}>14</td>
                    <td style={{ textAlign: 'right' }}>15</td>
                    <td style={{ textAlign: 'right' }}>14</td>
                    <td style={{ textAlign: 'right' }}>1</td>
                    <td style={{ textAlign: 'right' }}>66.000 đ</td>
                    <td><span className="chip bad">Cần xử lý</span></td>
                  </tr>
                  <tr>
                    <td style={{ paddingLeft: '22px', fontWeight: 600 }}>VNPay</td>
                    <td style={{ textAlign: 'right' }}>8</td>
                    <td style={{ textAlign: 'right' }}>8</td>
                    <td style={{ textAlign: 'right' }}>8</td>
                    <td style={{ textAlign: 'right' }}>0</td>
                    <td style={{ textAlign: 'right' }}>0 đ</td>
                    <td><span className="chip ok">Khớp</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="card" style={{ flex: '2 1 320px', minWidth: 0, padding: '20px 22px' }}>
            <h2 className="ct">7 ngày gần nhất</h2>
            <ul style={{ listStyle: 'none', margin: '12px 0 0', padding: 0 }}>
              {HISTORY.map((h) => (
                <li key={h.day} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '9px 0', borderBottom: '1px solid #EFEDEA', fontSize: '14px' }}>
                  <span style={{ color: '#2F2E33' }}>{h.day}</span>
                  <span style={{ color: '#6B6B6B' }}>{h.count}</span>
                  <span className={`chip ${h.cls}`}>{h.status}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}
