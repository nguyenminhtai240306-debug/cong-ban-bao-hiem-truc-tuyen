<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <title>Quy tắc bảo hiểm du lịch trong nước</title>
  <style>
    body {
      font-family: "DejaVu Sans", sans-serif;
      font-size: 12px;
      line-height: 1.55;
      color: #2F2E33;
      margin: 28px 32px;
    }
    .header {
      border-bottom: 3px solid #F4763F;
      padding-bottom: 12px;
      margin-bottom: 18px;
    }
    .brand { font-size: 16px; font-weight: bold; color: #B8430F; }
    .meta { font-size: 11px; color: #6B6B6B; margin-top: 4px; }
    h1 { font-size: 15px; text-align: center; margin: 18px 0 6px; text-transform: uppercase; }
    .subtitle { text-align: center; font-size: 11px; color: #6B6B6B; margin: 0 0 18px; }
    h2 { font-size: 13px; color: #B8430F; margin: 14px 0 6px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 11.5px; }
    th, td { border: 1px solid #D6D3CF; padding: 6px 8px; text-align: left; }
    th { background: #FFF6F0; color: #2F2E33; }
    .num { text-align: right; }
    .notice {
      margin-top: 18px;
      padding: 10px 12px;
      background: #FFF6F0;
      border-left: 4px solid #F4763F;
      font-size: 11px;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">{{ $setting->company_name }} ({{ $setting->short_name }})</div>
    <div class="meta">
      Mã số thuế: {{ $setting->tax_code ?: 'Đang cập nhật' }} · Hotline: {{ $setting->hotline }} · Email: {{ $setting->support_email ?: 'Đang cập nhật' }}
    </div>
    <div class="meta">Địa chỉ: {{ $setting->address ?: 'Đang cập nhật' }}</div>
  </div>

  <h1>Quy tắc bảo hiểm du lịch trong nước (Tự nguyện)</h1>
  <p class="subtitle">Phiên bản: QT-DL-2027.1 · Không chịu thuế GTGT (0%)</p>

  <h2>1. Đối tượng và phạm vi áp dụng</h2>
  <p>Áp dụng cho công dân Việt Nam và người nước ngoài cư trú hợp pháp tại Việt Nam đi du lịch, công tác trong lãnh thổ Việt Nam. Mỗi đơn hỗ trợ từ <strong>1 đến 10 người</strong>, thời gian chuyến đi từ <strong>1 đến 30 ngày</strong>.</p>

  <h2>2. Biểu phí và quyền lợi theo gói bảo hiểm</h2>
  <table>
    <thead>
      <tr>
        <th>Gói bảo hiểm</th>
        <th>Tai nạn cá nhân</th>
        <th>Chi phí y tế</th>
        <th>Hoãn/Hủy chuyến</th>
        <th class="num">Phí / người / ngày</th>
      </tr>
    </thead>
    <tbody>
      @foreach ($packages as $pkg)
        <tr>
          <td><strong>{{ $pkg->name }}</strong></td>
          <td>{{ $pkg->accident_limit }}</td>
          <td>{{ $pkg->medical_limit }}</td>
          <td>{{ $pkg->delay_limit ?: 'Theo quy tắc' }}</td>
          <td class="num">{{ number_format($pkg->daily_price, 0, ',', '.') }} đ</td>
        </tr>
      @endforeach
    </tbody>
  </table>

  <h2>3. Cấp và kiểm tra Giấy chứng nhận điện tử</h2>
  <p>Giấy chứng nhận điện tử dạng PDF có mã QR được gửi tự động tới email người mua ngay khi thanh toán thành công, kèm danh sách người được bảo hiểm trong đoàn.</p>

  <div class="notice">
    <strong>Lưu ý môi trường thử nghiệm:</strong> {{ $setting->watermark_text }}. Tài liệu này phục vụ mục đích mô phỏng nghiệp vụ trong đồ án thực tập.
  </div>
</body>
</html>
