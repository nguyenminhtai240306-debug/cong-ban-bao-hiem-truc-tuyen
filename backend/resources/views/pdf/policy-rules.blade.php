<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <title>Quy tắc bảo hiểm {{ $setting->policy_rules_version }}</title>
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
    .brand {
      font-size: 16px;
      font-weight: bold;
      color: #B8430F;
    }
    .meta {
      font-size: 11px;
      color: #6B6B6B;
      margin-top: 4px;
    }
    h1 {
      font-size: 15px;
      text-align: center;
      margin: 18px 0 6px;
      text-transform: uppercase;
    }
    .subtitle {
      text-align: center;
      font-size: 11px;
      color: #6B6B6B;
      margin: 0 0 18px;
    }
    h2 {
      font-size: 13px;
      color: #B8430F;
      margin: 14px 0 6px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 8px;
      font-size: 11.5px;
    }
    th, td {
      border: 1px solid #D6D3CF;
      padding: 6px 8px;
      text-align: left;
    }
    th {
      background: #FFF6F0;
      color: #2F2E33;
    }
    .num {
      text-align: right;
    }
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

  <h1>Quy tắc bảo hiểm bắt buộc trách nhiệm dân sự của chủ xe máy</h1>
  <p class="subtitle">Phiên bản: {{ $setting->policy_rules_version }} · Tham chiếu Nghị định 67/2023/NĐ-CP</p>

  <h2>1. Phạm vi bảo hiểm và mức trách nhiệm</h2>
  <p>Doanh nghiệp bảo hiểm bồi thường cho thiệt hại ngoài hợp đồng về sức khỏe, tính mạng và tài sản đối với bên thứ ba do xe mô tô, xe gắn máy tham gia giao thông gây ra:</p>
  <ul>
    <li>Thiệt hại về sức khỏe, tính mạng: tối đa <strong>150.000.000 đ / người / vụ tai nạn</strong>.</li>
    <li>Thiệt hại về tài sản: tối đa <strong>50.000.000 đ / vụ tai nạn</strong>.</li>
  </ul>

  <h2>2. Thời hạn bảo hiểm và biểu phí áp dụng hiện hành</h2>
  <p>Thời hạn bảo hiểm từ 1 đến 3 năm. Thuế GTGT áp dụng hiện hành: <strong>{{ rtrim(rtrim(number_format($setting->vat_rate, 2, ',', '.'), '0'), ',') }}%</strong>.</p>

  <table>
    <thead>
      <tr>
        <th>Loại xe</th>
        <th>Ghi chú</th>
        <th class="num">Phí 1 năm (chưa VAT)</th>
      </tr>
    </thead>
    <tbody>
      @foreach ($vehicleTypes as $vt)
        <tr>
          <td>{{ $vt->name }}</td>
          <td>{{ $vt->note }}</td>
          <td class="num">{{ number_format($vt->annual_price, 0, ',', '.') }} đ</td>
        </tr>
      @endforeach
    </tbody>
  </table>

  <h2>3. Cấp và kiểm tra Giấy chứng nhận điện tử</h2>
  <p>Giấy chứng nhận bảo hiểm điện tử dạng PDF có mã QR được gửi qua email và lưu trong tài khoản khách hàng ngay sau khi cổng thanh toán xác nhận giao dịch thành công. Giấy chứng nhận đã cấp không thể tự chỉnh sửa trực tiếp.</p>

  <div class="notice">
    <strong>Lưu ý môi trường thử nghiệm:</strong> {{ $setting->watermark_text }}. Tài liệu này phục vụ mục đích mô phỏng nghiệp vụ trong đồ án thực tập.
  </div>
</body>
</html>
