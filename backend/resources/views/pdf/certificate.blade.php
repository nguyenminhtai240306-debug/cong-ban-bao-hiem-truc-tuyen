<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <title>Giấy chứng nhận bảo hiểm {{ $certificate->certificate_number }}</title>
  <style>
    @page {
      margin: 22px 26px;
    }
    body {
      font-family: "DejaVu Sans", sans-serif;
      font-size: 11.5px;
      line-height: 1.5;
      color: #2F2E33;
      position: relative;
    }
    .watermark {
      position: fixed;
      top: 42%;
      left: 50%;
      width: 680px;
      margin-left: -340px;
      text-align: center;
      font-size: 28px;
      font-weight: bold;
      color: rgba(244, 118, 63, 0.16);
      transform: rotate(-28deg);
      z-index: -1;
    }
    .card {
      border: 2px solid #E8D9C9;
      padding: 22px 24px;
      background: #FFFFFF;
    }
    .header-table {
      width: 100%;
      border-collapse: collapse;
      border-bottom: 4px solid #F4763F;
      padding-bottom: 10px;
      margin-bottom: 14px;
    }
    .brand {
      font-size: 16px;
      font-weight: bold;
      color: #B8430F;
    }
    .sub-brand {
      font-size: 10px;
      color: #6B6B6B;
    }
    .cert-no {
      text-align: right;
      font-size: 12px;
    }
    .cert-no strong {
      color: #B8430F;
      font-size: 13px;
    }
    .title {
      text-align: center;
      font-size: 15px;
      font-weight: bold;
      color: #2F2E33;
      margin: 12px 0 4px;
      text-transform: uppercase;
    }
    .subtitle {
      text-align: center;
      font-size: 10.5px;
      color: #6B6B6B;
      margin: 0 0 16px;
    }
    .layout-table {
      width: 100%;
      border-collapse: collapse;
    }
    .layout-table td {
      vertical-align: top;
    }
    .info-table {
      width: 100%;
      border-collapse: collapse;
    }
    .info-table td {
      padding: 6px 8px;
      border-bottom: 1px solid #ECE9E6;
      vertical-align: top;
    }
    .lbl {
      width: 34%;
      font-size: 10px;
      text-transform: uppercase;
      color: #6B6B6B;
      font-weight: bold;
    }
    .val {
      font-size: 11.5px;
      color: #2F2E33;
      font-weight: bold;
    }
    .qr-cell {
      width: 165px;
      text-align: center;
      padding-left: 16px;
    }
    .qr-box {
      border: 1px solid #ECE9E6;
      padding: 8px;
      background: #FFFFFF;
    }
    .qr-caption {
      font-size: 9.5px;
      color: #6B6B6B;
      margin-top: 6px;
    }
    .section-title {
      margin: 16px 0 6px;
      font-size: 12px;
      font-weight: bold;
      color: #B8430F;
      text-transform: uppercase;
    }
    .traveler-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 4px;
      font-size: 10.5px;
    }
    .traveler-table th, .traveler-table td {
      border: 1px solid #D6D3CF;
      padding: 5px 7px;
      text-align: left;
    }
    .traveler-table th {
      background: #FFF6F0;
    }
    .footer-box {
      margin-top: 16px;
      padding-top: 10px;
      border-top: 1px solid #ECE9E6;
      font-size: 10px;
      color: #6B6B6B;
    }
    .notice {
      margin-top: 12px;
      padding: 8px 10px;
      background: #FFF6F0;
      border-left: 4px solid #F4763F;
      font-size: 10px;
      color: #6B4500;
    }
  </style>
</head>
<body>
  <div class="watermark">{{ $setting->watermark_text }}</div>

  <div class="card">
    <table class="header-table">
      <tr>
        <td>
          <div class="brand">{{ $setting->company_name }}</div>
          <div class="sub-brand">
            MST: {{ $setting->tax_code ?: 'Đang cập nhật' }} · Hotline 24/7: {{ $setting->hotline }}
          </div>
          <div class="sub-brand">{{ $setting->address }}</div>
        </td>
        <td class="cert-no">
          <div>Số Giấy chứng nhận</div>
          <strong>{{ $certificate->certificate_number }}</strong>
          <div class="sub-brand">Mã đơn: {{ $order->order_code }}</div>
        </td>
      </tr>
    </table>

    @if ($order->isTravel())
      <div class="title">GIẤY CHỨNG NHẬN BẢO HIỂM DU LỊCH TRONG NƯỚC</div>
      <div class="subtitle">Bảo hiểm tự nguyện · Quy tắc {{ $order->policy_rules_version }} · Không chịu thuế GTGT</div>
    @else
      <div class="title">GIẤY CHỨNG NHẬN BẢO HIỂM BẮT BUỘC TRÁCH NHIỆM DÂN SỰ CỦA CHỦ XE MÔ TÔ, XE GẮN MÁY</div>
      <div class="subtitle">Tham chiếu Nghị định 67/2023/NĐ-CP · Quy tắc {{ $order->policy_rules_version }}</div>
    @endif

    <table class="layout-table">
      <tr>
        <td>
          <table class="info-table">
            <tr>
              <td class="lbl">{{ $order->isTravel() ? 'Người mua / Đại diện' : 'Chủ xe' }}</td>
              <td class="val">{{ $order->owner_name }}</td>
            </tr>
            <tr>
              <td class="lbl">Điện thoại / Email</td>
              <td class="val">{{ $order->owner_phone }} · {{ $order->owner_email }}</td>
            </tr>
            <tr>
              <td class="lbl">Địa chỉ</td>
              <td class="val">{{ $order->owner_address }}</td>
            </tr>

            @if ($order->isTravel())
              <tr>
                <td class="lbl">Gói bảo hiểm</td>
                <td class="val">{{ $order->travel_package_name ?: 'Gói du lịch trong nước' }}</td>
              </tr>
              <tr>
                <td class="lbl">Điểm đến</td>
                <td class="val">{{ $order->destination }} ({{ $order->travelers_count }} người · {{ $order->trip_days }} ngày)</td>
              </tr>
              <tr>
                <td class="lbl">Thời hạn bảo hiểm</td>
                <td class="val">Từ 00:00 ngày {{ $order->start_date->format('d/m/Y') }} đến 24:00 ngày {{ $order->end_date->format('d/m/Y') }}</td>
              </tr>
              <tr>
                <td class="lbl">Tổng phí bảo hiểm</td>
                <td class="val">{{ number_format($order->total_amount, 0, ',', '.') }} đ (Không chịu thuế GTGT)</td>
              </tr>
              <tr>
                <td class="lbl">Quyền lợi tối đa</td>
                <td class="val">
                  Tai nạn: {{ $order->travelPackage?->accident_limit ?: 'Theo gói' }} ·
                  Y tế: {{ $order->travelPackage?->medical_limit ?: 'Theo gói' }}
                </td>
              </tr>
            @else
              <tr>
                <td class="lbl">Biển số xe</td>
                <td class="val">{{ $order->license_plate ?: 'CHƯA CẤP' }}</td>
              </tr>
              @if ($order->chassis_number || $order->engine_number)
                <tr>
                  <td class="lbl">Số khung / Số máy</td>
                  <td class="val">{{ $order->chassis_number ?: '—' }} / {{ $order->engine_number ?: '—' }}</td>
                </tr>
              @endif
              <tr>
                <td class="lbl">Loại xe</td>
                <td class="val">{{ $order->vehicle_type_name }}</td>
              </tr>
              <tr>
                <td class="lbl">Thời hạn bảo hiểm</td>
                <td class="val">Từ 00:00 ngày {{ $order->start_date->format('d/m/Y') }} đến 24:00 ngày {{ $order->end_date->format('d/m/Y') }} ({{ $order->years }} năm)</td>
              </tr>
              <tr>
                <td class="lbl">Phí bảo hiểm (gồm VAT)</td>
                <td class="val">{{ number_format($order->total_amount, 0, ',', '.') }} đ (Phí gốc {{ number_format($order->base_fee, 0, ',', '.') }} đ + VAT {{ rtrim(rtrim(number_format($order->vat_rate, 2, ',', '.'), '0'), ',') }}%)</td>
              </tr>
              <tr>
                <td class="lbl">Mức trách nhiệm</td>
                <td class="val">Về người: 150.000.000 đ/người/vụ · Về tài sản: 50.000.000 đ/vụ</td>
              </tr>
            @endif
          </table>
        </td>
        <td class="qr-cell">
          <div class="qr-box">
            <img src="{{ $qrDataUri }}" width="136" height="136" alt="Mã QR tra cứu">
          </div>
          <div class="qr-caption">
            <strong>Quét QR kiểm tra hiệu lực</strong><br>
            Tra cứu trực tuyến tại cổng {{ $setting->short_name }}
          </div>
        </td>
      </tr>
    </table>

    @if ($order->isTravel() && is_array($order->travelers) && count($order->travelers) > 0)
      <div class="section-title">Danh sách người được bảo hiểm ({{ count($order->travelers) }} người)</div>
      <table class="traveler-table">
        <thead>
          <tr>
            <th style="width: 8%;">STT</th>
            <th style="width: 46%;">Họ và tên</th>
            <th style="width: 24%;">Số CCCD / Hộ chiếu</th>
            <th style="width: 22%;">Ngày sinh</th>
          </tr>
        </thead>
        <tbody>
          @foreach ($order->travelers as $idx => $person)
            <tr>
              <td>{{ $idx + 1 }}</td>
              <td>{{ $person['name'] ?? '—' }}</td>
              <td>{{ $person['id_number'] ?? '—' }}</td>
              <td>{{ $person['dob'] ?? '—' }}</td>
            </tr>
          @endforeach
        </tbody>
      </table>
    @endif

    <div class="footer-box">
      <strong>Cấp điện tử lúc:</strong> {{ $certificate->issued_at->format('H:i \n\g\à\y d/m/Y') }}
      &nbsp;|&nbsp;
      <strong>Liên kết tra cứu:</strong> {{ $lookupUrl }}
    </div>

    <div class="notice">
      <strong>{{ $setting->watermark_text }}</strong> — Giấy chứng nhận điện tử được tạo tự động trong môi trường đồ án thực tập, không có giá trị pháp lý thực tế.
    </div>
  </div>
</body>
</html>
