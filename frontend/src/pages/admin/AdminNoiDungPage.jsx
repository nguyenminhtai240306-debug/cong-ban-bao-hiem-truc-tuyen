import React from 'react';
import AdminNav from '../../components/layout/AdminNav';

const BENEFITS = [
  { n: 1, text: 'Về người: tối đa 150 triệu đồng/người/vụ' },
  { n: 2, text: 'Về tài sản: tối đa 50 triệu đồng/vụ' },
  { n: 3, text: 'Thời hạn 1 đến 3 năm' }
];

export default function AdminNoiDungPage() {
  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '15px', lineHeight: 1.5, background: '#F4F3F1', display: 'flex', flexWrap: 'wrap', minHeight: '100vh' }}>
      <div style={{ flex: '1 1 248px', background: '#2B2A2F' }}>
        <AdminNav active="noidung" />
      </div>

      <main style={{ flex: '999 1 560px', minWidth: 0, padding: '28px 32px 48px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <header style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '24px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>
              Nội dung website
            </h1>
            <p className="sub">Phòng Sản phẩm sửa nội dung, không cần lập trình viên. Mọi lần xuất bản đều lưu phiên bản.</p>
          </div>
          <a className="btn-o" href="/TrangChu">Mở website</a>
        </header>

        <div role="tablist" aria-label="Loại nội dung" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', borderBottom: '1px solid #E2DFDB' }}>
          <button type="button" role="tab" aria-selected="true" style={{ minHeight: '42px', padding: '0 14px', border: 0, background: 'transparent', fontFamily: 'inherit', fontSize: '14px', fontWeight: 700, color: '#B8430F', cursor: 'pointer', borderBottom: '2px solid #B8430F', marginBottom: '-1px' }}>
            Trang sản phẩm
          </button>
          <button type="button" role="tab" aria-selected="false" style={{ minHeight: '42px', padding: '0 14px', border: 0, background: 'transparent', fontFamily: 'inherit', fontSize: '14px', fontWeight: 500, color: '#3F3E43', cursor: 'pointer', borderBottom: '2px solid transparent', marginBottom: '-1px' }}>
            Banner
          </button>
          <button type="button" role="tab" aria-selected="false" style={{ minHeight: '42px', padding: '0 14px', border: 0, background: 'transparent', fontFamily: 'inherit', fontSize: '14px', fontWeight: 500, color: '#3F3E43', cursor: 'pointer', borderBottom: '2px solid transparent', marginBottom: '-1px' }}>
            Câu hỏi thường gặp
          </button>
          <button type="button" role="tab" aria-selected="false" style={{ minHeight: '42px', padding: '0 14px', border: 0, background: 'transparent', fontFamily: 'inherit', fontSize: '14px', fontWeight: 500, color: '#3F3E43', cursor: 'pointer', borderBottom: '2px solid transparent', marginBottom: '-1px' }}>
            Tài liệu quy tắc
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'flex-start' }}>
          <nav aria-label="Danh sách trang" className="card" style={{ flex: '1 1 230px', minWidth: 0, padding: '12px' }}>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>
                <a href="#" style={{ display: 'block', padding: '10px 12px', borderRadius: '8px', textDecoration: 'none', color: '#2F2E33' }}>
                  <span style={{ display: 'block', fontWeight: 600 }}>Trang chủ</span>
                  <span className="chip ok" style={{ marginTop: '4px' }}>Đã xuất bản</span>
                </a>
              </li>
              <li>
                <a href="#" aria-current="page" style={{ display: 'block', padding: '10px 12px', borderRadius: '8px', textDecoration: 'none', color: '#2F2E33', background: '#FFF6F0', border: '1.5px solid #B8430F' }}>
                  <span style={{ display: 'block', fontWeight: 700 }}>Bảo hiểm xe máy</span>
                  <span className="chip wait" style={{ marginTop: '4px' }}>Có bản nháp</span>
                </a>
              </li>
              <li>
                <a href="#" style={{ display: 'block', padding: '10px 12px', borderRadius: '8px', textDecoration: 'none', color: '#2F2E33' }}>
                  <span style={{ display: 'block', fontWeight: 600 }}>Bảo hiểm du lịch</span>
                  <span className="chip ok" style={{ marginTop: '4px' }}>Đã xuất bản</span>
                </a>
              </li>
              <li>
                <a href="#" style={{ display: 'block', padding: '10px 12px', borderRadius: '8px', textDecoration: 'none', color: '#2F2E33' }}>
                  <span style={{ display: 'block', fontWeight: 600 }}>Tra cứu GCN</span>
                  <span className="chip ok" style={{ marginTop: '4px' }}>Đã xuất bản</span>
                </a>
              </li>
              <li>
                <a href="#" style={{ display: 'block', padding: '10px 12px', borderRadius: '8px', textDecoration: 'none', color: '#2F2E33' }}>
                  <span style={{ display: 'block', fontWeight: 600 }}>Chính sách dữ liệu cá nhân</span>
                  <span className="chip ok" style={{ marginTop: '4px' }}>Đã xuất bản</span>
                </a>
              </li>
            </ul>
          </nav>

          <form className="card" onSubmit={(e) => e.preventDefault()} style={{ flex: '3 1 480px', minWidth: 0, padding: '22px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px', alignItems: 'center' }}>
              <h2 className="ct">Bảo hiểm xe máy</h2>
              <span className="sub">Bản nháp lưu lúc 15:04 14/09/2027</span>
            </div>

            <label>
              <span className="lbl">Tiêu đề trang</span>
              <input className="in" defaultValue="Bảo hiểm bắt buộc trách nhiệm dân sự của chủ xe máy" />
            </label>

            <div>
              <span className="lbl">Mô tả ngắn</span>
              <div style={{ border: '1px solid #D6D3CF', borderRadius: '8px', overflow: 'hidden' }}>
                <div role="toolbar" aria-label="Định dạng" style={{ display: 'flex', gap: '2px', padding: '4px 6px', borderBottom: '1px solid #EFEDEA', background: '#FAF9F7' }}>
                  <button className="tool" type="button" aria-label="Đậm">B</button>
                  <button className="tool" type="button" aria-label="Nghiêng" style={{ fontStyle: 'italic' }}>I</button>
                  <button className="tool" type="button" aria-label="Danh sách">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
                    </svg>
                  </button>
                  <button className="tool" type="button" aria-label="Chèn liên kết">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
                    </svg>
                  </button>
                </div>
                <textarea
                  aria-label="Mô tả ngắn"
                  rows={3}
                  defaultValue="Bồi thường cho người bị thiệt hại khi xe của bạn gây tai nạn. Chọn loại xe và thời hạn, phí hiện ngay bên phải."
                  style={{
                    display: 'block',
                    width: '100%',
                    boxSizing: 'border-box',
                    border: 0,
                    padding: '10px 12px',
                    fontFamily: 'inherit',
                    fontSize: '14px',
                    color: '#2F2E33',
                    resize: 'vertical'
                  }}
                />
              </div>
            </div>

            <div>
              <span className="lbl">Quyền lợi chính</span>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {BENEFITS.map((b) => (
                  <li key={b.n} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span aria-hidden="true" style={{ color: '#ABA8A4', cursor: 'grab' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="9" cy="6" r="1.6" />
                        <circle cx="15" cy="6" r="1.6" />
                        <circle cx="9" cy="12" r="1.6" />
                        <circle cx="15" cy="12" r="1.6" />
                        <circle cx="9" cy="18" r="1.6" />
                        <circle cx="15" cy="18" r="1.6" />
                      </svg>
                    </span>
                    <input className="in" defaultValue={b.text} aria-label={`Quyền lợi ${b.n}`} />
                    <button className="tool" type="button" aria-label={`Xóa quyền lợi ${b.n}`} style={{ color: '#A8251B' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
              <button className="btn-o" type="button" style={{ marginTop: '10px', minHeight: '36px' }}>+ Thêm quyền lợi</button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ flex: '1 1 220px' }}>
                <span className="lbl">Ảnh minh họa</span>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', minHeight: '120px', border: '1.5px dashed #C9C5C0', borderRadius: '10px', background: '#FAF9F7', color: '#6B6B6B', fontSize: '13px', textAlign: 'center', padding: '12px' }}>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                  Kéo thả ảnh hoặc <a href="#">chọn tệp</a>
                  <br />
                  JPG, PNG, tối đa 2 MB
                </div>
              </div>

              <div style={{ flex: '1 1 220px' }}>
                <span className="lbl">Tệp quy tắc bảo hiểm</span>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', padding: '12px', border: '1px solid #E7E4E0', borderRadius: '10px' }}>
                  <span style={{ width: '38px', height: '38px', borderRadius: '8px', background: '#FDE8E6', color: '#A8251B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 800 }}>
                    PDF
                  </span>
                  <span style={{ flex: '1 1 auto', fontSize: '14px' }}>
                    <strong style={{ color: '#2F2E33', display: 'block' }}>QT-XM-2027.1.pdf</strong>
                    <span className="sub">412 KB · tải lên 01/03/2027</span>
                  </span>
                  <button className="btn-o" type="button" style={{ minHeight: '34px', padding: '0 10px' }}>Thay</button>
                </div>
              </div>
            </div>
          </form>

          <aside style={{ flex: '2 1 260px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <section className="card" style={{ padding: '20px' }}>
              <h2 className="ct">Xuất bản</h2>
              <div style={{ margin: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <span>Trạng thái</span>
                  <span className="chip wait">Nháp chưa xuất bản</span>
                </div>
                <label style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input type="radio" name="when" defaultChecked style={{ accentColor: '#B8430F' }} />
                  Xuất bản ngay
                </label>
                <label style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input type="radio" name="when" style={{ accentColor: '#B8430F' }} />
                  Hẹn giờ
                </label>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button className="btn" type="button">Xuất bản</button>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <a className="btn-o" href="/TinhPhi" style={{ flex: '1 1 0' }}>Xem trước</a>
                  <button className="btn-o" type="button" style={{ flex: '1 1 0' }}>Lưu nháp</button>
                </div>
              </div>
            </section>

            <section className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h2 className="ct">Tối ưu tìm kiếm</h2>
              <label>
                <span className="lbl">Đường dẫn</span>
                <input className="in" defaultValue="/bao-hiem-xe-may" />
              </label>
              <label>
                <span className="lbl">Tiêu đề hiển thị trên Google</span>
                <input className="in" defaultValue="Mua bảo hiểm xe máy online, nhận GCN ngay" />
                <span className="sub" style={{ display: 'block' }}>42/60 ký tự</span>
              </label>
            </section>

            <section className="card" style={{ padding: '20px' }}>
              <h2 className="ct">Lịch sử phiên bản</h2>
              <ol style={{ listStyle: 'none', margin: '10px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
                <li>
                  <span style={{ color: '#2F2E33' }}>Nháp: sửa mô tả ngắn</span>
                  <span className="sub" style={{ display: 'block' }}>Nguyễn Thảo · 15:04 14/09</span>
                </li>
                <li>
                  <span style={{ color: '#2F2E33' }}>Xuất bản bản 4</span>
                  <span className="sub" style={{ display: 'block' }}>Nguyễn Thảo · 09:10 01/09</span>
                </li>
                <li>
                  <span style={{ color: '#2F2E33' }}>Xuất bản bản 3</span>
                  <span className="sub" style={{ display: 'block' }}>Phạm Quốc Anh · 08:30 01/03</span>
                </li>
              </ol>
            </section>
          </aside>
        </div>

        <section className="card" style={{ padding: '20px 0 6px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px', alignItems: 'center', padding: '0 22px 12px' }}>
            <div>
              <h2 className="ct">Banner trang chủ</h2>
              <p className="sub">Hiển thị theo thứ tự, tự bật tắt theo lịch</p>
            </div>
            <button className="btn-o" type="button">+ Thêm banner</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ paddingLeft: '22px' }}>Thứ tự</th>
                  <th>Ảnh</th>
                  <th>Tiêu đề</th>
                  <th>Liên kết tới</th>
                  <th>Thời gian hiển thị</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ paddingLeft: '22px' }}>1</td>
                  <td><span style={{ display: 'block', width: '96px', height: '40px', borderRadius: '6px', background: '#F4763F' }} /></td>
                  <td style={{ color: '#2F2E33', fontWeight: 600 }}>Tái tục xe máy online trong 1 phút</td>
                  <td>/hop-dong-cua-toi</td>
                  <td>01/09 – 30/09/2027</td>
                  <td><span className="chip ok">Đang chạy</span></td>
                </tr>
                <tr>
                  <td style={{ paddingLeft: '22px' }}>2</td>
                  <td><span style={{ display: 'block', width: '96px', height: '40px', borderRadius: '6px', background: '#3D4F66' }} /></td>
                  <td style={{ color: '#2F2E33', fontWeight: 600 }}>Du lịch mùa thu, bảo hiểm cả nhóm</td>
                  <td>/bao-hiem-du-lich</td>
                  <td>15/09 – 31/10/2027</td>
                  <td><span className="chip ok">Đang chạy</span></td>
                </tr>
                <tr>
                  <td style={{ paddingLeft: '22px' }}>3</td>
                  <td><span style={{ display: 'block', width: '96px', height: '40px', borderRadius: '6px', background: '#E7E4E0' }} /></td>
                  <td style={{ color: '#2F2E33', fontWeight: 600 }}>Nghỉ lễ cuối năm an tâm</td>
                  <td>/bao-hiem-du-lich</td>
                  <td>15/12/2027 – 05/01/2028</td>
                  <td><span className="chip info">Đã lên lịch</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
