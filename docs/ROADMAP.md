# Phân tách Frontend / Backend & Thứ tự thực hiện Website

> **Đề tài:** Xây dựng cổng bán bảo hiểm trực tuyến tích hợp thanh toán điện tử và cấp giấy chứng nhận điện tử có mã QR  
> **Phạm vi bắt buộc (3 tháng):** 1 sản phẩm (*Bảo hiểm bắt buộc TNDS chủ xe máy*), 3 vai trò (*Khách vãng lai, Khách hàng, Quản trị viên*), 1 cổng thanh toán (*MoMo Sandbox + chế độ giả lập `fake`*), 8 nhóm chức năng bắt buộc (**CN1–CN8**).  
> **Tên hiển thị trong hệ thống:** `Công ty bảo hiểm ABC` (lưu trong cấu hình CSDL, không viết cứng trong code). Mọi GCN in dòng chữ **"BẢN THỬ NGHIỆM – KHÔNG CÓ GIÁ TRỊ"**.

---

## PHẦN 1: PHÂN CHIA FRONTEND VÀ BACKEND

### A. Frontend (`frontend/` — React + Vite + Axios)
Chịu trách nhiệm giao diện người dùng (giữ nguyên phong cách cam chủ đạo `#F4763F` / `#B8430F`, chữ `#2F2E33`, font Montserrat & Roboto, mobile-first), quản lý state trình duyệt, validate form cơ bản và gọi REST API từ Backend.

| Nhóm | Màn hình / Thành phần | File trong `frontend/src/` | Chức năng DOCX | Trạng thái |
|---|---|---|---|---|
| **Dùng chung** | Đầu trang khách hàng | `components/layout/SiteHeader.jsx` | CN1, CN8 | Đã tách (giữ 100% UI) |
| **Dùng chung** | Chân trang khách hàng | `components/layout/SiteFooter.jsx` | CN1, CN8 | Đã tách (giữ 100% UI) |
| **Dùng chung** | Menu quản trị | `components/layout/AdminNav.jsx` | CN8 | Đã tách (giữ 100% UI) |
| **Khách hàng** | KH1 — Trang chủ | `pages/customer/MainPage.jsx` | CN1, CN2 | Bắt buộc (ẩn khối du lịch khi nối thật) |
| **Khách hàng** | KH2 — Tính phí xe máy | `pages/customer/TinhPhiPage.jsx` | CN2 | Bắt buộc |
| **Khách hàng** | KH3 — Thông tin & thanh toán | `pages/customer/DatMuaPage.jsx` | CN3, CN4 | Bắt buộc (chỉ bật MoMo/Fake) |
| **Khách hàng** | KH4 — Thanh toán thành công | `pages/customer/KetQuaPage.jsx` | CN5 | Bắt buộc |
| **Khách hàng** | KH5 — Tra cứu GCN | `pages/customer/TraCuuPage.jsx` | CN6 | Bắt buộc |
| **Khách hàng** | KH6 — Hợp đồng của tôi | `pages/customer/TaiKhoanPage.jsx` | CN7 | Bắt buộc (bỏ tái tục ở bản lõi) |
| **Khách hàng (Tự thiết kế thêm)** | Đăng ký & Đăng nhập | `pages/customer/AuthPage.jsx` *(cần tạo mới)* | CN3 | Bắt buộc |
| **Quản trị** | QT1 — Dashboard | `pages/admin/AdminDashboardPage.jsx` | CN8 | Bắt buộc (bản rút gọn: số đơn, doanh thu/ngày, đơn mới) |
| **Quản trị** | QT2 — Đơn hàng | `pages/admin/AdminDonHangPage.jsx` | CN8 | Bắt buộc (chưa cần xuất Excel) |
| **Quản trị** | QT3 — Chi tiết đơn | `pages/admin/AdminChiTietDonPage.jsx` | CN4, CN5, CN8 | Bắt buộc |
| **Quản trị** | QT5 — Sản phẩm & biểu phí | `pages/admin/AdminBieuPhiPage.jsx` | CN8 | Bắt buộc (bản rút gọn: sửa phí theo loại xe & VAT) |
| **Quản trị (Tự thiết kế thêm)** | Cấu hình doanh nghiệp | `pages/admin/AdminCauHinhPage.jsx` *(cần tạo mới)* | CN8 | Bắt buộc (tên, logo, MST, địa chỉ, hotline) |
| **Mở rộng (Điểm cộng)** | QT4 — Đối soát thanh toán | `pages/admin/AdminDoiSoatPage.jsx` | Mở rộng | Làm sau khi CN1–CN8 ổn định |
| **Mở rộng (Điểm cộng)** | QT6 — Nội dung (CMS) | `pages/admin/AdminNoiDungPage.jsx` | Mở rộng | Làm sau khi CN1–CN8 ổn định |
| **Mở rộng (Điểm cộng)** | QT7 — Thống kê & báo cáo | `pages/admin/AdminBaoCaoPage.jsx` | Mở rộng | Làm sau khi CN1–CN8 ổn định |

---

### B. Backend (`backend/` — PHP 8.2+ / Laravel REST API + MySQL 8)
Chịu trách nhiệm toàn bộ nghiệp vụ, bảo mật, phân quyền từng API, tính phí, xử lý giao dịch thanh toán, sinh PDF có mã QR và chạy hàng đợi gửi email.

#### 1. Các bảng cơ sở dữ liệu cốt lõi (chuẩn 3NF)
1. `users`: `id`, `name`, `email` (unique), `password` (bcrypt), `phone`, `role` (`customer` | `admin`)
2. `company_settings`: `id`, `company_name`, `logo_path`, `tax_code`, `address`, `hotline`, `support_email`, `vat_rate`
3. `vehicle_types`: `id`, `code`, `name`, `note`, `annual_price`, `is_active`, `sort_order`
4. `quotes`: `id`, `quote_code` (unique), `vehicle_type_id`, `years` (1–3), `start_date`, `end_date`, `base_fee`, `vat_rate`, `vat_amount`, `total_amount`, `expires_at`
5. `orders`: `id`, `order_code` (unique), `user_id`, `quote_id`, `vehicle_type_id`, `owner_name`, `owner_phone`, `owner_email`, `owner_address`, `license_plate`, `chassis_number`, `engine_number`, `years`, `start_date`, `end_date`, `base_fee`, `vat_rate`, `vat_amount`, `total_amount`, `agreed_terms_at`, `status` (`pending` | `paid` | `failed` | `expired`), `expires_at`
6. `payment_transactions`: `id`, `order_id`, `driver` (`momo` | `fake`), `gateway_trans_id`, `amount`, `status`, `pay_url`, `paid_at`
7. `ipn_logs`: `id`, `order_id` (nullable), `driver`, `gateway_trans_id`, `signature_valid` (bool), `amount`, `result_code`, `process_status` (`processed` | `duplicate_ignored` | `invalid_signature` | `amount_mismatch` | `order_expired`), `raw_payload` (JSON), `received_at`
8. `certificates`: `id`, `order_id` (unique — ràng buộc DB chống cấp trùng!), `certificate_number` (unique, VD: `ABC-XM-27-000142`), `lookup_token` (unique UUID/hash khó đoán dùng cho QR), `pdf_path`, `issued_at`, `email_sent_at`
9. `jobs` & `failed_jobs`: Bảng hàng đợi chuẩn của Laravel (`QUEUE_CONNECTION=database`).

#### 2. Danh sách REST API chính
- **Public (Khách vãng lai):**
  - `GET /api/config/company` — Lấy tên, logo, hotline, địa chỉ hiển thị toàn site
  - `GET /api/products/motorbike` — Thông tin sản phẩm, bảng loại xe, quyền lợi, FAQ
  - `POST /api/quotes` — Tính phí từ DB, validate `start_date >= today`, trả về phí + `quote_code`
  - `GET /api/certificates/lookup` — Tra cứu theo số GCN hoặc `lookup_token` (middleware `throttle:10,60`, che PII)
- **Auth (Sanctum):**
  - `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Customer (`auth:sanctum`):**
  - `POST /api/orders` — Validate dữ liệu, **tính lại phí ở backend**, lưu `agreed_terms_at`, tạo đơn `pending` (hạn 30 phút)
  - `POST /api/orders/{code}/pay` — Gọi `PaymentManager` (`momo` hoặc `fake`), trả về `pay_url`
  - `GET /api/orders/{code}` — Xem kết quả/trạng thái đơn (kiểm tra chính chủ)
  - `GET /api/my/contracts` — Danh sách hợp đồng của tôi (CN7)
  - `GET /api/certificates/{number}/download` — Tải file PDF GCN từ `storage/app/gcn/` (kiểm tra chính chủ hoặc admin)
  - `POST /api/certificates/{number}/resend-email` — Đưa job gửi lại email vào hàng đợi
- **Payment Gateway & Fake Driver:**
  - `POST /api/payments/momo/ipn` — Nhận IPN MoMo (verify HMAC, `lockForUpdate()`, idempotent, cấp GCN)
  - `GET /api/payments/fake/{orderCode}` & `POST /api/payments/fake/{orderCode}/callback` — Trang thanh toán giả lập 3 nút (Thành công / Thất bại / Hủy) tự gửi IPN có chữ ký hợp lệ
- **Admin (`auth:sanctum` + `role:admin`):**
  - `GET /api/admin/dashboard` — Số đơn, doanh thu theo ngày, đơn mới nhất
  - `GET /api/admin/orders` — Lọc theo trạng thái, tìm theo mã đơn/số GCN/email/SĐT/biển số
  - `GET /api/admin/orders/{code}` — Chi tiết đơn, timeline, bảng nhật ký IPN
  - `POST /api/admin/orders/{code}/resend-certificate` — Gửi lại email GCN
  - `GET /api/admin/pricing` & `PUT /api/admin/pricing` — Sửa đơn giá từng loại xe và thuế suất VAT
  - `GET /api/admin/settings` & `PUT /api/admin/settings` — Sửa tên, logo, MST, địa chỉ, hotline doanh nghiệp

---

## PHẦN 2: THỨ TỰ THỰC HIỆN ĐỂ HOÀN THIỆN WEBSITE

Thực hiện tuần tự theo đúng 5 giai đoạn để không bị tắc ở phần khó nhất (**CN4 Thanh toán IPN** và **CN5 Cấp GCN PDF/QR**):

### Bước 1 — Khởi tạo hạ tầng & CSDL (Tuần 3–4 · T2.2 → T2.7)
1. Khởi tạo project **Laravel** bên trong thư mục `backend/` và cài `laravel/sanctum`, `barryvdh/laravel-dompdf`, `simplesoftwareio/simple-qrcode`.
2. Viết **Migrations** cho 8 bảng lõi + bảng `jobs`; viết **Seeders** dữ liệu mẫu (3 tài khoản: 1 admin + khách hàng mẫu, 4 loại xe máy, VAT 10%, cấu hình `Bảo hiểm ABC`).
3. Kiểm thử chạy toàn bộ stack bằng Docker (`docker compose up -d --build`): Backend `localhost:8000`, Frontend `localhost:5173`, Mailpit `localhost:8025`, tự chạy `migrate --seed`.

### Bước 2 — Xác thực & Phân quyền 3 vai trò (Tuần 5 · T3.1)
4. **Backend:** Làm `AuthController` (Sanctum) + middleware `EnsureRole` bảo vệ mọi API.
5. **Frontend:** Thiết kế thêm màn hình `AuthPage.jsx` (Đăng ký / Đăng nhập theo đúng bảng màu `#F4763F` / `#B8430F`, bo tròn), nối `SiteHeader` hiển thị trạng thái đăng nhập / đăng xuất, cấu hình guard route cho `/admin` và `TaiKhoan`.

### Bước 3 — Trang sản phẩm & Tính phí động từ DB (Tuần 5–6 · T3.2, T3.3)
6. **Backend:** Làm `ProductController`, `PricingService`, `QuoteController` (`POST /api/quotes` đọc từ `vehicle_types` + `company_settings.vat_rate`, validate ngày bắt đầu >= hôm nay).
7. **Frontend:** Nối `MainPage` (KH1) và `TinhPhiPage` (KH2) gọi API lấy loại xe + tính phí thật, hiển thị `quote_code` trả về từ Backend, truyền `quote_code` sang bước đặt mua.

### Bước 4 — Đặt mua & Hết hạn đơn sau 30 phút (Tuần 6 · T3.4)
8. **Backend:** Làm `OrderController@store` (validate SĐT, email, biển số; bắt buộc tick đồng ý quy tắc -> lưu `agreed_terms_at`; tính lại phí bằng `PricingService`; đặt `expires_at = now()->addMinutes(30)`). Viết Command `ExpirePendingOrders` chạy mỗi phút qua `Laravel Scheduler`.
9. **Frontend:** Nối `DatMuaPage` (KH3) bắt buộc đăng nhập trước khi thanh toán, hiện đồng hồ đếm ngược 30 phút thật, gọi `POST /api/orders` rồi gọi `POST /api/orders/{code}/pay`.

### Bước 5 — Thanh toán MoMo Sandbox, Chế độ Fake & Xử lý IPN (Tuần 6–7 · T3.5, T3.6 — *Trọng tâm #1*)
10. **Backend:** Xây dựng `PaymentDriverInterface`, `FakePaymentDriver` trước để test trơn tru không cần mạng ngoài, sau đó hoàn thiện `MomoPaymentDriver` (sandbox + ngrok).
11. **Backend:** Xây dựng endpoint IPN:
    - Ghi `ipn_logs` cho **mọi** request đến (kể cả sai chữ ký).
    - Kiểm tra chữ ký HMAC, kiểm tra tồn tại đơn, kiểm tra số tiền khớp, kiểm tra đơn chưa hết hạn.
    - Bọc cập nhật trong `DB::transaction()` + `lockForUpdate()`: nếu đơn đã `paid` -> đánh dấu `duplicate_ignored` và trả `200`, **không** cấp GCN lần 2.
    - Nếu hợp lệ -> chuyển `orders.status = 'paid'`, tạo bản ghi `certificates` (unique `order_id`), dispatch `IssueCertificateJob`.
    - Cho phép thanh toán lại cùng đơn nếu lần trước thất bại/hủy mà đơn vẫn còn trong 30 phút.
12. **Frontend:** Nối trang `KetQuaPage` (KH4) đọc trạng thái đơn bằng polling nhẹ từ `GET /api/orders/{code}` (tuyệt đối không tự coi Return URL là đã thanh toán).

### Bước 6 — Cấp GCN PDF có mã QR & Gửi email qua Queue (Tuần 7–8 · T3.7 — *Trọng tâm #2*)
13. **Backend:** Thiết kế mẫu Blade `resources/views/pdf/certificate.blade.php` (nhúng font tiếng Việt DejaVu Sans/Roboto, chèn SVG QR từ `simple-qrcode` trỏ tới `{FRONTEND_URL}/#/TraCuu?token={lookup_token}`, watermark mờ chéo `BẢN THỬ NGHIỆM – KHÔNG CÓ GIÁ TRỊ`).
14. **Backend:** Hoàn thiện `IssueCertificateJob` (lưu file vào `storage/app/gcn/{so_gcn}.pdf`) -> nối tiếp `SendCertificateEmailJob` (gửi email kèm PDF vào Mailpit, retry 3 lần).
15. **Frontend:** Nối nút **Tải giấy chứng nhận (PDF)** và **Gửi lại email** trên `KetQuaPage` (KH4).

### Bước 7 — Tra cứu GCN & Hợp đồng của tôi (Tuần 8 · T3.8)
16. **Backend:** Làm `CertificateController@lookup` (che tên/biển số/SĐT, áp dụng `throttle:10,60` theo IP) và `OrderController@myContracts` (chỉ trả về đơn của `auth()->id()`).
17. **Frontend:** Nối `TraCuuPage` (KH5 — hỗ trợ mở thẳng từ link quét QR) và `TaiKhoanPage` (KH6 — danh sách hợp đồng thật & tải lại PDF).

### Bước 8 — Kiểm thử tự động PHPUnit mốc giữa kỳ (Tuần 8 · T3.9)
18. Viết & chạy xanh toàn bộ PHPUnit test:
    - Tính phí đúng theo DB (không tin giá client).
    - Phân quyền 3 vai trò (khách hàng không xem/tải được GCN của người khác, không vào được API admin).
    - **5 tình huống IPN:** hợp lệ, sai chữ ký, sai số tiền, gửi lặp 2 lần liên tiếp (idempotent), đến sau khi đơn đã hết hạn.

### Bước 9 — Phân hệ Quản trị (Tuần 9–10 · T4.1 → T4.4)
19. **Backend + Frontend (QT5):** Quản lý bảng phí theo loại xe & VAT (đơn cũ giữ nguyên số tiền).
20. **Backend + Frontend (Cấu hình DN):** Tạo trang cấu hình thông tin doanh nghiệp (tên, logo, MST, địa chỉ, hotline) -> tự động cập nhật cho Header, Footer, Email và PDF GCN.
21. **Backend + Frontend (QT2 & QT3):** Danh sách đơn (lọc trạng thái, tìm theo mã đơn/số GCN/email/SĐT/biển số), Chi tiết đơn kèm bảng nhật ký IPN và nút Gửi lại email GCN.
22. **Backend + Frontend (QT1):** Dashboard rút gọn (số đơn, doanh thu theo ngày bằng Recharts hoặc biểu đồ cột có sẵn, danh sách đơn mới nhất).

### Bước 10 — Kiểm thử tổng thể, Responsive & Demo (Tuần 10–11 · T4.5 → T5.5)
23. Rà soát hiển thị mobile, chạy thử bằng `docker compose up` trên máy sạch với tài khoản mẫu trong `README.md`.
24. Test demo luồng thật qua **MoMo Sandbox + ngrok** và quét mã QR thực tế bằng điện thoại.
25. *(Tùy chọn điểm cộng — chỉ làm sau khi CN1–CN8 hoàn thiện và pass hết test)*: Job truy vấn MoMo quá 15 phút, Bảo hiểm du lịch, Tái tục, Hủy/hoàn phí, QT4 Đối soát, QT6 CMS, QT7 Báo cáo 6 tháng & xuất Excel, VNPay.
