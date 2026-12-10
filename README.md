# Cổng Bán Bảo Hiểm Trực Tuyến (Bảo Hiểm ABC)

Dự án đồ án tốt nghiệp: **Xây dựng cổng bán bảo hiểm trực tuyến tích hợp thanh toán điện tử và cấp giấy chứng nhận điện tử có mã QR**.

## Cấu trúc thư mục

```text
tt/
├── frontend/            # React + Vite + Axios (đã tách sẵn 13 màn hình & 3 component từ HTML gốc, giữ 100% UI)
├── backend/             # PHP 8.2+ / Laravel REST API (Dockerfile, .env.example, hướng dẫn cấu trúc module)
├── docs/                # Tài liệu đặc tả & lộ trình thực hiện chi tiết (ROADMAP.md)
├── docker-compose.yml   # Chạy đồng bộ app, web (nginx), queue, scheduler, frontend, mysql, mailpit
└── nginx.conf           # Cấu hình Nginx cho Laravel API
```

## Chạy nhanh Frontend (xem giao diện đã tách)

```bash
cd frontend
npm install
npm run dev
```

Sau đó mở trình duyệt tại `http://localhost:5173` (tự động chuyển vào `/TrangChu`).

- Nhóm khách hàng (`KH1`–`KH6`): `/TrangChu`, `/TinhPhi`, `/DatMua`, `/KetQua`, `/TraCuu`, `/TaiKhoan`
- Nhóm quản trị (`QT1`–`QT7`): `/admin` (`/AdminDashboard`), `/AdminDonHang`, `/AdminChiTietDon`, `/AdminDoiSoat`, `/AdminBieuPhi`, `/AdminNoiDung`, `/AdminBaoCao`

## Tài liệu chi tiết

- Xem lộ trình & phân chia Frontend / Backend: [`docs/ROADMAP.md`](./docs/ROADMAP.md)
- Xem hướng dẫn dựng Backend PHP/Laravel: [`backend/README.md`](./backend/README.md)
