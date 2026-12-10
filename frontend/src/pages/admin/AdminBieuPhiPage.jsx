import React from 'react';
import AdminNav from '../../components/layout/AdminNav';

export default function AdminBieuPhiPage() {
  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '15px', lineHeight: 1.5, background: '#F4F3F1', display: 'flex', flexWrap: 'wrap', minHeight: '100vh' }}>
      <div style={{ flex: '1 1 248px', background: '#2B2A2F' }}>
        <AdminNav active="bieuphi" />
      </div>

      <main style={{ flex: '999 1 560px', minWidth: 0, padding: '28px 32px 48px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <header style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '24px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>
              Sản phẩm và biểu phí
            </h1>
            <p className="sub">Mỗi lần đổi phí tạo một phiên bản mới; đơn đã mua giữ nguyên phí theo phiên bản cũ.</p>
          </div>
          <span className="chip info">Số liệu biểu phí du lịch là số mẫu</span>
        </header>

        <div role="tablist" aria-label="Sản phẩm" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', borderBottom: '1px solid #E2DFDB' }}>
          <button type="button" role="tab" aria-selected="false" style={{ minHeight: '42px', padding: '0 14px', border: 0, background: 'transparent', fontFamily: 'inherit', fontSize: '14px', fontWeight: 500, color: '#3F3E43', cursor: 'pointer', borderBottom: '2px solid transparent', marginBottom: '-1px' }}>
            Xe máy (TNDS)
          </button>
          <button type="button" role="tab" aria-selected="true" style={{ minHeight: '42px', padding: '0 14px', border: 0, background: 'transparent', fontFamily: 'inherit', fontSize: '14px', fontWeight: 700, color: '#B8430F', cursor: 'pointer', borderBottom: '2px solid #B8430F', marginBottom: '-1px' }}>
            Du lịch trong nước
          </button>
        </div>

        <section className="card" style={{ padding: '18px 22px' }}>
          <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '14px 24px' }}>
            <div><dt className="k">Trạng thái</dt><dd className="v"><span className="chip ok">Đang bán</span></dd></div>
            <div><dt className="k">Mã sản phẩm</dt><dd className="v">DL-NOIDIA</dd></div>
            <div><dt className="k">Thuế GTGT</dt><dd className="v">Không chịu thuế</dd></div>
            <div><dt className="k">Quy tắc</dt><dd className="v"><a href="#">QT-DL-2027.1 (PDF)</a></dd></div>
            <div><dt className="k">Mẫu GCN</dt><dd className="v">GCN-DL v2 · <a href="#">Xem trước</a></dd></div>
          </dl>
        </section>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'flex-start' }}>
          <section className="card" style={{ flex: '1 1 260px', minWidth: 0, padding: '20px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 6px 12px' }}>
              <h2 className="ct">Phiên bản</h2>
              <button className="btn-o" type="button" style={{ minHeight: '34px', padding: '0 10px' }}>+ Tạo bản mới</button>
            </div>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <li>
                <a href="#" aria-current="true" style={{ display: 'block', padding: '12px', borderRadius: '10px', background: '#FFF6F0', border: '1.5px solid #B8430F', textDecoration: 'none' }}>
                  <span style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <strong style={{ color: '#2F2E33' }}>DL-2027.2</strong>
                    <span className="chip wait">Nháp</span>
                  </span>
                  <span className="sub" style={{ display: 'block' }}>Dự kiến áp dụng từ 01/10/2027</span>
                </a>
              </li>
              <li>
                <a href="#" style={{ display: 'block', padding: '12px', borderRadius: '10px', border: '1px solid #EFEDEA', textDecoration: 'none' }}>
                  <span style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <strong style={{ color: '#2F2E33' }}>DL-2027.1</strong>
                    <span className="chip ok">Đang áp dụng</span>
                  </span>
                  <span className="sub" style={{ display: 'block' }}>Từ 01/03/2027</span>
                </a>
              </li>
              <li>
                <a href="#" style={{ display: 'block', padding: '12px', borderRadius: '10px', border: '1px solid #EFEDEA', textDecoration: 'none' }}>
                  <span style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <strong style={{ color: '#2F2E33' }}>DL-2026.4</strong>
                    <span className="chip muted">Hết hiệu lực</span>
                  </span>
                  <span className="sub" style={{ display: 'block' }}>01/10/2026 – 28/02/2027</span>
                </a>
              </li>
            </ul>
          </section>

          <section className="card" style={{ flex: '3 1 520px', minWidth: 0, padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start' }}>
              <div>
                <h2 className="ct">Biểu phí DL-2027.2</h2>
                <p className="sub">Tạo từ DL-2027.1 bởi Nguyễn Thảo, phòng Sản phẩm, 12/09/2027</p>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                Áp dụng từ <input className="in" defaultValue="01/10/2027" style={{ width: '120px' }} />
              </label>
            </div>

            <div>
              <h3 style={{ fontSize: '14px', color: '#2F2E33', margin: '0 0 8px' }}>Phí theo gói (đồng/người/ngày)</h3>
              <div style={{ overflowX: 'auto', border: '1px solid #EFEDEA', borderRadius: '10px' }}>
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Gói</th>
                      <th>Bản đang áp dụng</th>
                      <th>Bản nháp</th>
                      <th>Thay đổi</th>
                      <th>Mức trách nhiệm tối đa</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ fontWeight: 600 }}>Cơ bản</td>
                      <td>10.000</td>
                      <td><input className="in" defaultValue="11.000" aria-label="Phí gói Cơ bản" style={{ width: '110px' }} /></td>
                      <td className="up">▲ 10,0%</td>
                      <td>50.000.000 đ/người</td>
                    </tr>
                    <tr>
                      <td style={{ fontWeight: 600 }}>Nâng cao</td>
                      <td>22.000</td>
                      <td><input className="in" defaultValue="24.000" aria-label="Phí gói Nâng cao" style={{ width: '110px' }} /></td>
                      <td className="up">▲ 9,1%</td>
                      <td>150.000.000 đ/người</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
              <div style={{ flex: '1 1 260px' }}>
                <h3 style={{ fontSize: '14px', color: '#2F2E33', margin: '0 0 8px' }}>Hệ số theo tuổi</h3>
                <div style={{ border: '1px solid #EFEDEA', borderRadius: '10px', overflow: 'hidden' }}>
                  <table className="tbl">
                    <thead>
                      <tr><th>Tuổi</th><th>Hệ số</th></tr>
                    </thead>
                    <tbody>
                      <tr><td>0 – 17</td><td><input className="in" defaultValue="0,8" aria-label="Hệ số 0 đến 17 tuổi" style={{ width: '80px' }} /></td></tr>
                      <tr><td>18 – 60</td><td><input className="in" defaultValue="1,0" aria-label="Hệ số 18 đến 60 tuổi" style={{ width: '80px' }} /></td></tr>
                      <tr><td>61 – 70</td><td><input className="in" defaultValue="1,5" aria-label="Hệ số 61 đến 70 tuổi" style={{ width: '80px' }} /></td></tr>
                      <tr><td>71 – 80</td><td><input className="in" defaultValue="2,0" aria-label="Hệ số 71 đến 80 tuổi" style={{ width: '80px' }} /></td></tr>
                      <tr><td>Trên 80</td><td style={{ color: '#6B6B6B' }}>Không nhận</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ flex: '1 1 220px' }}>
                <h3 style={{ fontSize: '14px', color: '#2F2E33', margin: '0 0 8px' }}>Giới hạn mỗi đơn</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    Số ngày tối đa<input className="in" defaultValue="30" style={{ width: '80px' }} />
                  </label>
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    Số người tối đa<input className="in" defaultValue="10" style={{ width: '80px' }} />
                  </label>
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    Mua trước ngày đi tối đa<input className="in" defaultValue="60 ngày" style={{ width: '80px' }} />
                  </label>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'flex-end', paddingTop: '16px', borderTop: '1px solid #EFEDEA' }}>
              <button className="btn-o" type="button">Hủy bản nháp</button>
              <button className="btn-o" type="button">Lưu nháp</button>
              <button className="btn" type="button">Gửi duyệt</button>
            </div>
          </section>

          <div style={{ flex: '2 1 300px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <section className="card" style={{ padding: '20px 22px' }}>
              <h2 className="ct">Thử tính phí</h2>
              <p className="sub">Gói Nâng cao · 4 ngày · 2 người 18–60 tuổi, 1 người 65 tuổi</p>
              <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Theo DL-2027.1</span><strong style={{ color: '#2F2E33' }}>308.000 đ</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Theo DL-2027.2 (nháp)</span><strong style={{ color: '#2F2E33' }}>336.000 đ</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px dashed #E2DFDB' }}>
                  <span>Chênh lệch</span><strong className="up">+28.000 đ</strong>
                </div>
              </div>
              <p className="sub" style={{ marginTop: '10px' }}>24.000 × 4 ngày × (1,0 + 1,0 + 1,5) = 336.000 đ</p>
            </section>

            <section className="card" style={{ padding: '20px 22px' }}>
              <h2 className="ct">Nhật ký thay đổi</h2>
              <ol style={{ listStyle: 'none', margin: '12px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
                <li>
                  <span style={{ color: '#2F2E33' }}>Gói Nâng cao: 22.000 → 24.000</span>
                  <span className="sub" style={{ display: 'block' }}>Nguyễn Thảo · 14:20 12/09/2027</span>
                </li>
                <li>
                  <span style={{ color: '#2F2E33' }}>Gói Cơ bản: 10.000 → 11.000</span>
                  <span className="sub" style={{ display: 'block' }}>Nguyễn Thảo · 14:18 12/09/2027</span>
                </li>
                <li>
                  <span style={{ color: '#2F2E33' }}>Tạo bản nháp DL-2027.2 từ DL-2027.1</span>
                  <span className="sub" style={{ display: 'block' }}>Nguyễn Thảo · 14:15 12/09/2027</span>
                </li>
              </ol>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
