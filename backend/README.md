# Backend — PHP / Laravel REST API

Backend sử dụng **PHP 8.2+ & Laravel (bản ổn định mới nhất)**, cung cấp REST API cho Frontend React, xử lý tính phí từ CSDL, tích hợp thanh toán MoMo (và chế độ giả lập `fake`), cấp Giấy chứng nhận (GCN) PDF có mã QR và gửi email qua hàng đợi.

## 1. Khởi tạo project Laravel trong thư mục này

Khi bắt đầu giai đoạn dựng khung (T2.7), chạy lệnh khởi tạo Laravel vào thư mục `backend/`:

```bash
# Cài Laravel (tạo tạm rồi chép vào backend/ nếu thư mục đã có Dockerfile và .env.example)
composer create-project laravel/laravel temp-laravel
# Chép nội dung temp-laravel vào backend/ (giữ lại Dockerfile và .env.example)

# Cài các gói bắt buộc theo đặc tả đồ án
composer require laravel/sanctum
composer require barryvdh/laravel-dompdf
composer require simplesoftwareio/simple-qrcode
```

## 2. Cấu trúc thư mục PHP/Laravel đề xuất

```text
backend/
├── app/
│   ├── Console/Commands/
│   │   └── ExpirePendingOrders.php         # Job định kỳ: chuyển đơn Chờ thanh toán quá 30 phút sang Hết hạn
│   ├── Http/
│   │   ├── Controllers/Api/
│   │   │   ├── AuthController.php          # CN3: Đăng ký, đăng nhập, đăng xuất, thông tin user (Sanctum)
│   │   │   ├── ProductController.php       # CN1: Thông tin sản phẩm xe máy, quyền lợi, FAQ, tải quy tắc PDF
│   │   │   ├── QuoteController.php         # CN2: Tính phí theo DB & lưu mã báo giá
│   │   │   ├── OrderController.php         # CN3, CN7: Tạo đơn, thanh toán lại, danh sách hợp đồng của tôi
│   │   │   ├── PaymentController.php       # CN4: Tạo link thanh toán, trang giả lập fake, endpoint nhận IPN
│   │   │   ├── CertificateController.php   # CN5, CN6, CN7: Tra cứu công khai (có throttle & che PII), tải PDF GCN
│   │   │   └── Admin/
│   │   │       ├── DashboardController.php # CN8 (QT1): Thống kê số đơn & doanh thu theo ngày
│   │   │       ├── OrderAdminController.php# CN8 (QT2, QT3): Lọc/tìm đơn, chi tiết đơn, nhật ký IPN, gửi lại GCN
│   │   │       ├── PricingController.php   # CN8 (QT5): Quản lý bảng phí theo loại xe & VAT
│   │   │       └── SettingController.php   # CN8: Cấu hình thông tin doanh nghiệp (tên, logo, MST, địa chỉ, hotline)
│   │   ├── Middleware/
│   │   │   └── EnsureRole.php              # Kiểm tra vai trò (customer / admin) cho từng API
│   │   └── Requests/                       # FormRequest validate biển số, SĐT, email, ngày hiệu lực >= hôm nay
│   ├── Jobs/
│   │   ├── IssueCertificateJob.php         # CN5: Tạo file PDF có mã QR SVG -> lưu storage/app/gcn/{so_gcn}.pdf
│   │   └── SendCertificateEmailJob.php     # CN5: Gửi email kèm file PDF qua Queue (--tries=3)
│   ├── Mail/
│   │   └── CertificateIssuedMail.php       # Mẫu email gửi GCN
│   ├── Models/
│   │   ├── User.php                        # Cột role: customer | admin
│   │   ├── VehicleType.php                 # Loại xe & đơn giá chưa VAT
│   │   ├── Quote.php                       # Báo giá đã tính (mã báo giá, giá trị lưu lại)
│   │   ├── Order.php                       # Đơn hàng (snapshot phí, trạng thái, hạn giữ đơn 30p, đồng ý quy tắc)
│   │   ├── PaymentTransaction.php          # Giao dịch cổng thanh toán
│   │   ├── IpnLog.php                      # Nhật ký mọi IPN nhận được (kể cả sai chữ ký)
│   │   ├── Certificate.php                 # GCN điện tử (số GCN duy nhất, lookup_token khó đoán, file_path)
│   │   └── CompanySetting.php              # Cấu hình thông tin doanh nghiệp (Bảo hiểm ABC)
│   └── Services/
│       ├── PricingService.php              # CN2: Đọc DB, tính phí gốc + VAT + tổng tiền (Backend là nguồn chân lý duy nhất)
│       ├── CertificateService.php          # CN5: Cấp số GCN, render Blade PDF + QR SVG, chống cấp trùng
│       └── Payment/
│           ├── PaymentDriverInterface.php  # Giao diện chung để dễ mở rộng VNPay
│           ├── PaymentManager.php          # Chọn driver theo PAYMENT_DRIVER (momo | fake)
│           ├── MomoPaymentDriver.php       # Tích hợp MoMo Sandbox + ký/kiểm tra HMAC SHA256
│           └── FakePaymentDriver.php       # Chế độ thanh toán giả lập (3 nút: Thành công / Thất bại / Hủy)
├── database/
│   ├── migrations/                         # Tạo bảng chuẩn 3NF + bảng jobs của Laravel Queue
│   └── seeders/                            # Dữ liệu mẫu: 3 tài khoản test, 4 loại xe, VAT 10%, cấu hình Bảo hiểm ABC
├── resources/views/
│   ├── pdf/certificate.blade.php           # Mẫu GCN PDF (nhúng font DejaVu Sans/Roboto + watermark BẢN THỬ NGHIỆM)
│   └── emails/certificate.blade.php        # Mẫu email gửi GCN
├── routes/
│   └── api.php                             # Toàn bộ REST API + middleware auth:sanctum, role, throttle
└── tests/Feature/
    ├── PricingTest.php                     # PHPUnit kiểm thử tính phí
    ├── AuthorizationTest.php               # PHPUnit kiểm thử phân quyền 3 vai trò
    └── PaymentIpnTest.php                  # PHPUnit kiểm thử 5 tình huống IPN (hợp lệ, sai chữ ký, sai tiền, lặp, đơn hết hạn)
```

## 3. Quy tắc kỹ thuật bắt buộc (Phi chức năng)

1. **Không bao giờ tin giá từ Frontend**: Khi tạo đơn (`POST /api/orders`), luôn gọi `PricingService` tính lại từ DB.
2. **Chống cấp trùng GCN (Idempotency + Concurrency)**: Khi xử lý IPN, bọc trong `DB::transaction()` và dùng `Order::where(...)->lockForUpdate()->first()`.
3. **Không xác nhận thanh toán bằng Return URL**: Chỉ IPN hợp lệ mới chuyển đơn sang `paid` và dispatch `IssueCertificateJob`.
4. **Lưu file PDF ngoài thư mục `public/`**: Lưu tại `storage/app/gcn/{so_gcn}.pdf`, chỉ cho tải qua API có kiểm tra quyền sở hữu.
5. **Che thông tin cá nhân (PII) khi tra cứu công khai**: Dùng `lookup_token` (UUID/random) trên QR, không dùng số GCN tăng dần; áp dụng `throttle:10,60` theo IP; không ghi PII vào log.
