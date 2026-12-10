# Cổng Bán Bảo Hiểm Trực Tuyến (Bảo Hiểm ABC)

Dự án đồ án thực tập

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

Sau đó mở trình duyệt tại `http://localhost:5173`

- Nhóm khách hàng (`KH1`–`KH6`): `/TrangChu`, `/TinhPhi`, `/DatMua`, `/KetQua`, `/TraCuu`, `/TaiKhoan`
- Nhóm quản trị (`QT1`–`QT7`): `/admin` (`/AdminDashboard`), `/AdminDonHang`, `/AdminChiTietDon`, `/AdminDoiSoat`, `/AdminBieuPhi`, `/AdminNoiDung`, `/AdminBaoCao`

## Tài khoản thử (cho 3 vai trò)

| Vai trò | Email | Mật khẩu | Ghi chú |
|---|---|---|---|
| **Khách vãng lai** | *(Không cần đăng nhập)* | — | Xem sản phẩm, tính phí, tra cứu GCN |
| **Khách hàng 1** | `minhkhoa@example.com` | `Customer@123456` | Có sẵn 1 hợp đồng mẫu `ABC-XM-27-000142` |
| **Khách hàng 2** | `khachhang2@example.com` | `Customer@123456` | Dùng kiểm tra phân quyền tách biệt hợp đồng |
| **Quản trị viên** | `admin@baohiem-abc.local` | `Admin@123456` | Truy cập `/admin` quản lý đơn, biểu phí, cấu hình |

## Chạy nhanh bằng Docker

```bash
cp backend/.env.example backend/.env
docker compose up -d --build
```

- Trang khách hàng: `http://localhost:5173/TrangChu`
- Trang quản trị: `http://localhost:5173/admin`
- Backend API: `http://localhost:8000/api/health`
- Hộp thư giả Mailpit: `http://localhost:8025`

## Tài liệu chi tiết

- Xem lộ trình & phân chia Frontend / Backend: [`docs/ROADMAP.md`](./docs/ROADMAP.md)
- Xem hướng dẫn dựng Backend PHP/Laravel: [`backend/README.md`](./backend/README.md)
