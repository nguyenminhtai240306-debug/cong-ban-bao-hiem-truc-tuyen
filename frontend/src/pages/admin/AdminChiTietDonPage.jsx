import React from 'react';
import AdminNav from '../../components/layout/AdminNav';

const G = '#ABA8A4';
const O = '#F4763F';
const OK = '#17663A';

const EVENTS = [
  { t: '09:40:05', title: 'Tạo báo giá BG-270915-0042', note: 'Biểu phí XM-2027.1 · 66.000 đ', dot: G },
  { t: '09:41:22', title: 'Tạo đơn, trạng thái Chờ thanh toán', note: 'Giữ đơn đến 10:11:22', dot: G },
  { t: '09:41:30', title: 'Chuyển khách sang MoMo', note: 'Mã giao dịch MOMO-3141877', dot: G },
  { t: '09:42:47', title: 'IPN hợp lệ: đơn chuyển Đã thanh toán', note: 'Chữ ký đúng, số tiền khớp', dot: O },
  { t: '09:42:48', title: 'Cấp GCN ABC-XM-27-000142', note: 'Tạo PDF có mã QR', dot: OK },
  { t: '09:42:51', title: 'Gửi email cho khách thành công', note: 'minhkhoa@example.com', dot: OK },
  { t: '09:43:15', title: 'Nhận IPN lặp lại, bỏ qua', note: 'Không cấp thêm GCN', dot: G }
];

export default function AdminChiTietDonPage() {
  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '15px', lineHeight: 1.5, background: '#F4F3F1', display: 'flex', flexWrap: 'wrap', minHeight: '100vh' }}>
      <div style={{ flex: '1 1 248px', background: '#2B2A2F' }}>
        <AdminNav active="donhang" />
      </div>

      <main style={{ flex: '999 1 560px', minWidth: 0, padding: '28px 32px 48px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <header style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div>
            <nav aria-label="Vị trí trang" style={{ fontSize: '13px', color: '#6B6B6B' }}>
              <a href="/AdminDonHang" style={{ textDecoration: 'none' }}>Đơn hàng</a> › DH-270915-00142
            </nav>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', marginTop: '6px' }}>
              <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '24px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>
                DH-270915-00142
              </h1>
              <span className="chip ok">Đã cấp GCN</span>
            </div>
            <p className="sub">Tạo lúc 09:41:22 ngày 15/09/2027 · Lê Minh Khoa</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button className="btn-o" type="button">Tải GCN</button>
            <button className="btn" type="button">Gửi lại GCN qua email</button>
            <button className="btn-d" type="button">Đề nghị hủy</button>
          </div>
        </header>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'flex-start' }}>
          <div style={{ flex: '3 1 520px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <section className="card" style={{ padding: '20px 22px' }}>
              <h2 className="ct">Thông tin đơn</h2>
              <dl className="dl">
                <div><dt className="k">Sản phẩm</dt><dd className="v">TNDS bắt buộc chủ xe máy</dd></div>
                <div><dt className="k">Thời hạn</dt><dd className="v">1 năm · 15/09/2027 – 14/09/2028</dd></div>
                <div><dt className="k">Mã báo giá</dt><dd className="v">BG-270915-0042</dd></div>
                <div><dt className="k">Phiên bản biểu phí</dt><dd className="v">XM-2027.1</dd></div>
                <div><dt className="k">Phí (chưa VAT)</dt><dd className="v">60.000 đ</dd></div>
                <div><dt className="k">Thuế GTGT</dt><dd className="v">6.000 đ</dd></div>
                <div><dt className="k">Tổng thanh toán</dt><dd className="v" style={{ fontSize: '17px', fontWeight: 700 }}>66.000 đ</dd></div>
                <div><dt className="k">Số GCN</dt><dd className="v">ABC-XM-27-000142</dd></div>
                <div style={{ gridColumn: '1 / -1' }}><dt className="k">Đồng ý quy tắc</dt><dd className="v">QT-XM-2027.1 lúc 09:41:20 ngày 15/09/2027</dd></div>
              </dl>
            </section>

            <section className="card" style={{ padding: '20px 22px' }}>
              <h2 className="ct">Khách hàng và xe</h2>
              <dl className="dl">
                <div><dt className="k">Họ tên</dt><dd className="v">Lê Minh Khoa</dd></div>
                <div><dt className="k">Số điện thoại</dt><dd className="v">0912 345 678</dd></div>
                <div><dt className="k">Email</dt><dd className="v">minhkhoa@example.com</dd></div>
                <div><dt className="k">Biển số</dt><dd className="v">59X1-234.56</dd></div>
                <div><dt className="k">Loại xe</dt><dd className="v">Mô tô 2 bánh trên 50 cc</dd></div>
                <div style={{ gridColumn: '1 / -1' }}><dt className="k">Địa chỉ</dt><dd className="v">12 Nguyễn Trãi, Phường Bến Thành, TP. Hồ Chí Minh</dd></div>
              </dl>
            </section>

            <section className="card" style={{ padding: '20px 0 6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '0 22px 12px', flexWrap: 'wrap' }}>
                <h2 className="ct" style={{ margin: 0 }}>Thông báo thanh toán (IPN)</h2>
                <span className="sub">2 lần nhận · 1 lần xử lý</span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="tbl">
                  <thead>
                    <tr>
                      <th style={{ paddingLeft: '22px' }}>Thời điểm</th>
                      <th>Mã giao dịch cổng</th>
                      <th>Kết quả</th>
                      <th>Chữ ký</th>
                      <th style={{ textAlign: 'right' }}>Số tiền</th>
                      <th>Hệ thống xử lý</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ paddingLeft: '22px' }} className="mono">09:42:47</td>
                      <td className="mono">MOMO-3141877</td>
                      <td>Thành công</td>
                      <td><span className="chip ok">Hợp lệ</span></td>
                      <td style={{ textAlign: 'right' }}>66.000 đ</td>
                      <td><span className="chip ok">Đã xử lý</span></td>
                    </tr>
                    <tr>
                      <td style={{ paddingLeft: '22px' }} className="mono">09:43:15</td>
                      <td className="mono">MOMO-3141877</td>
                      <td>Thành công</td>
                      <td><span className="chip ok">Hợp lệ</span></td>
                      <td style={{ textAlign: 'right' }}>66.000 đ</td>
                      <td><span className="chip muted">Bỏ qua, đã xử lý trước đó</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <div style={{ flex: '2 1 340px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <section className="card" style={{ padding: '20px 22px' }}>
              <h2 className="ct">Dòng thời gian</h2>
              <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {EVENTS.map((e) => (
                  <li key={`${e.t}-${e.title}`} style={{ display: 'flex', gap: '14px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span style={{ width: '12px', height: '12px', borderRadius: '50%', marginTop: '5px', background: e.dot }} />
                      <span style={{ flex: '1 1 auto', width: '2px', background: '#E7E4E0', margin: '4px 0' }} />
                    </div>
                    <div style={{ paddingBottom: '16px' }}>
                      <span className="mono" style={{ color: '#6B6B6B' }}>{e.t}</span>
                      <p style={{ margin: '2px 0 0', color: '#2F2E33', fontWeight: 500 }}>{e.title}</p>
                      <p className="sub">{e.note}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section className="card" style={{ padding: '20px 22px' }}>
              <h2 className="ct">Ghi chú hỗ trợ</h2>
              <div style={{ padding: '12px 14px', borderRadius: '10px', background: '#FAF9F7', fontSize: '14px' }}>
                <p style={{ margin: 0, color: '#2F2E33' }}>
                  Khách gọi hỏi chưa thấy email, đã hướng dẫn kiểm tra hộp thư rác. Khách xác nhận đã nhận.
                </p>
                <p className="sub">Ngô Thảo Vy · CSKH · 10:02 15/09/2027</p>
              </div>
              <label style={{ display: 'block', marginTop: '12px', fontSize: '13px', color: '#3F3E43' }}>
                Thêm ghi chú
                <textarea
                  rows={3}
                  style={{
                    display: 'block',
                    width: '100%',
                    boxSizing: 'border-box',
                    marginTop: '4px',
                    padding: '10px 12px',
                    border: '1px solid #D6D3CF',
                    borderRadius: '8px',
                    fontFamily: 'inherit',
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                  placeholder="Nội dung trao đổi với khách"
                />
              </label>
              <button className="btn-o" type="button" style={{ marginTop: '10px' }}>Lưu ghi chú</button>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
