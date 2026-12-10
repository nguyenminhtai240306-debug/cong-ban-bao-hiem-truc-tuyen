import React, { useState } from 'react';
import AdminNav from '../../components/layout/AdminNav';

const TABS = [
  { k: 'all', label: 'Tất cả', n: '538' },
  { k: 'ok', label: 'Đã cấp GCN', n: '409' },
  { k: 'wait', label: 'Chờ thanh toán', n: '6' },
  { k: 'bad', label: 'Thất bại', n: '18' },
  { k: 'refund', label: 'Chờ hoàn phí', n: '1' },
  { k: 'cancel', label: 'Đã hủy', n: '2' },
  { k: 'exp', label: 'Hết hạn', n: '102' }
];

const STATUS_MAP = {
  ok: { status: 'Đã cấp GCN', cls: 'ok' },
  wait: { status: 'Chờ thanh toán', cls: 'wait' },
  bad: { status: 'Thanh toán thất bại', cls: 'bad' },
  refund: { status: 'Chờ hoàn phí', cls: 'info' },
  cancel: { status: 'Đã hủy', cls: 'muted' },
  exp: { status: 'Hết hạn', cls: 'muted' }
};

const ALL_ORDERS = [
  { id: 'DH-270915-00142', name: 'Lê Minh Khoa', phone: '0912 ••• 678', product: 'Xe máy · 59X1-234.56', amount: '66.000 đ', gate: 'MoMo', s: 'ok', gcn: 'ABC-XM-27-000142', time: '15/09 09:42' },
  { id: 'DH-270915-00141', name: 'Trần Thị Mai', phone: '0987 ••• 102', product: 'Du lịch · Đà Lạt, 3 người', amount: '264.000 đ', gate: 'VNPay', s: 'ok', gcn: 'ABC-DL-27-000087', time: '15/09 09:31' },
  { id: 'DH-270915-00140', name: 'Phạm Văn Hùng', phone: '0903 ••• 455', product: 'Xe máy · 51H2-118.07 · 2 năm', amount: '132.000 đ', gate: 'MoMo', s: 'wait', gcn: '—', time: '15/09 09:28' },
  { id: 'DH-270915-00139', name: 'Đỗ Ngọc Ánh', phone: '0938 ••• 219', product: 'Du lịch · Phú Quốc, 2 người', amount: '176.000 đ', gate: 'VNPay', s: 'bad', gcn: '—', time: '15/09 09:12' },
  { id: 'DH-270915-00138', name: 'Võ Thành Long', phone: '0976 ••• 830', product: 'Xe máy · 43C1-552.19', amount: '60.500 đ', gate: 'MoMo', s: 'ok', gcn: 'ABC-XM-27-000141', time: '15/09 08:57' },
  { id: 'DH-270914-00137', name: 'Bùi Thu Trang', phone: '0915 ••• 664', product: 'Xe máy · 29K1-301.44', amount: '66.000 đ', gate: 'MoMo', s: 'refund', gcn: 'ABC-XM-27-000139', time: '14/09 20:15' },
  { id: 'DH-270914-00136', name: 'Nguyễn Hoàng Nam', phone: '0909 ••• 371', product: 'Xe máy · 59P2-447.81 · 3 năm', amount: '198.000 đ', gate: 'VNPay', s: 'ok', gcn: 'ABC-XM-27-000138', time: '14/09 18:02' },
  { id: 'DH-270914-00135', name: 'Lý Bảo Châu', phone: '0962 ••• 548', product: 'Du lịch · Hội An, 4 người', amount: '160.000 đ', gate: 'MoMo', s: 'ok', gcn: 'ABC-DL-27-000086', time: '14/09 16:40' },
  { id: 'DH-270914-00134', name: 'Hà Gia Huy', phone: '0934 ••• 097', product: 'Xe máy · 61B1-205.33', amount: '66.000 đ', gate: 'MoMo', s: 'exp', gcn: '—', time: '14/09 22:15' },
  { id: 'DH-270914-00133', name: 'Châu Mỹ Linh', phone: '0918 ••• 726', product: 'Xe máy · 50E1-772.08', amount: '66.000 đ', gate: 'VNPay', s: 'cancel', gcn: 'ABC-XM-27-000136', time: '14/09 11:26' }
];

export default function AdminDonHangPage() {
  const [tab, setTab] = useState('all');

  const rows = ALL_ORDERS.filter((r) => tab === 'all' || r.s === tab).map((r) => ({ ...r, ...STATUS_MAP[r.s] }));

  return (
    <div style={{ fontFamily: 'Roboto, Arial, sans-serif', color: '#4A4A4A', fontSize: '15px', lineHeight: 1.5, background: '#F4F3F1', display: 'flex', flexWrap: 'wrap', minHeight: '100vh' }}>
      <div style={{ flex: '1 1 248px', background: '#2B2A2F' }}>
        <AdminNav active="donhang" />
      </div>

      <main style={{ flex: '999 1 560px', minWidth: 0, padding: '28px 32px 48px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <header style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontFamily: 'Montserrat, Arial, sans-serif', fontSize: '24px', fontWeight: 700, color: '#2F2E33', margin: 0 }}>Đơn hàng</h1>
            <p className="sub">538 đơn từ 01/09 đến 15/09/2027</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button className="btn-o" type="button">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
              </svg>
              Xuất Excel
            </button>
          </div>
        </header>

        <div role="tablist" aria-label="Lọc theo trạng thái" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', borderBottom: '1px solid #E2DFDB' }}>
          {TABS.map((t) => {
            const on = t.k === tab;
            return (
              <button
                key={t.k}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setTab(t.k)}
                style={{
                  minHeight: '42px',
                  padding: '0 14px',
                  border: 0,
                  background: 'transparent',
                  fontFamily: 'inherit',
                  fontSize: '14px',
                  cursor: 'pointer',
                  marginBottom: '-1px',
                  fontWeight: on ? 700 : 500,
                  color: on ? '#B8430F' : '#3F3E43',
                  borderBottom: `2px solid ${on ? '#B8430F' : 'transparent'}`
                }}
              >
                {t.label}{' '}
                <span style={{ display: 'inline-block', marginLeft: '4px', padding: '0 7px', borderRadius: '10px', fontSize: '12px', background: '#EFEDEA', color: '#3F3E43' }}>
                  {t.n}
                </span>
              </button>
            );
          })}
        </div>

        <form className="card" onSubmit={(e) => e.preventDefault()} style={{ padding: '16px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-end' }}>
          <label style={{ flex: '3 1 300px', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', color: '#3F3E43' }}>
            Tìm kiếm
            <input className="in" style={{ width: '100%' }} placeholder="Mã đơn, số GCN, email, số điện thoại hoặc biển số" />
          </label>
          <label style={{ flex: '1 1 160px', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', color: '#3F3E43' }}>
            Sản phẩm
            <select className="in">
              <option>Tất cả sản phẩm</option>
              <option>Xe máy (TNDS)</option>
              <option>Du lịch trong nước</option>
            </select>
          </label>
          <label style={{ flex: '1 1 150px', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', color: '#3F3E43' }}>
            Cổng thanh toán
            <select className="in">
              <option>Tất cả cổng</option>
              <option>MoMo</option>
              <option>VNPay</option>
            </select>
          </label>
          <label style={{ flex: '1 1 190px', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', color: '#3F3E43' }}>
            Ngày tạo
            <input className="in" defaultValue="01/09/2027 – 15/09/2027" />
          </label>
          <button className="btn" type="button">Lọc</button>
          <button className="btn-o" type="button">Xóa lọc</button>
        </form>

        <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ width: '1%' }}><input type="checkbox" aria-label="Chọn tất cả" /></th>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Sản phẩm, đối tượng</th>
                  <th style={{ textAlign: 'right' }}>Số tiền</th>
                  <th>Cổng</th>
                  <th>Trạng thái</th>
                  <th>Số GCN</th>
                  <th>Tạo lúc</th>
                  <th>
                    <span style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Thao tác</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td><input type="checkbox" aria-label={`Chọn ${r.id}`} /></td>
                    <td>
                      <a href="/AdminChiTietDon" style={{ fontWeight: 600, textDecoration: 'none' }}>{r.id}</a>
                    </td>
                    <td>
                      <span style={{ display: 'block', color: '#2F2E33', fontWeight: 500 }}>{r.name}</span>
                      <span style={{ fontSize: '12.5px', color: '#6B6B6B' }}>{r.phone}</span>
                    </td>
                    <td>{r.product}</td>
                    <td style={{ textAlign: 'right', color: '#2F2E33', fontWeight: 600 }}>{r.amount}</td>
                    <td>{r.gate}</td>
                    <td><span className={`chip ${r.cls}`}>{r.status}</span></td>
                    <td style={{ color: '#3F3E43' }}>{r.gcn}</td>
                    <td style={{ color: '#6B6B6B' }}>{r.time}</td>
                    <td>
                      <a className="btn-o" href="/AdminChiTietDon" style={{ minHeight: '34px', padding: '0 12px' }}>Xem</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {rows.length === 0 && (
            <p style={{ margin: 0, padding: '32px', textAlign: 'center', color: '#6B6B6B' }}>
              Không có đơn nào ở trạng thái này trong trang hiện tại.
            </p>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderTop: '1px solid #EFEDEA' }}>
            <span style={{ fontSize: '14px', color: '#6B6B6B' }}>Hiển thị 1–10 trong 538 đơn</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button className="pg" type="button" aria-label="Trang trước">‹</button>
              <button className="pg" type="button" aria-current="page" style={{ background: '#2F2E33', color: '#FFFFFF', borderColor: '#2F2E33' }}>1</button>
              <button className="pg" type="button">2</button>
              <button className="pg" type="button">3</button>
              <span style={{ alignSelf: 'center', color: '#6B6B6B' }}>…</span>
              <button className="pg" type="button">54</button>
              <button className="pg" type="button" aria-label="Trang sau">›</button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
