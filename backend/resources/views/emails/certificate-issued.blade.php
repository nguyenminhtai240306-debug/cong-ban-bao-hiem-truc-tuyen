<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <title>Giấy chứng nhận bảo hiểm {{ $certificate->certificate_number }}</title>
</head>
<body style="font-family: Arial, Helvetica, sans-serif; color: #2F2E33; background: #F5F5F5; margin: 0; padding: 24px;">
  <div style="max-width: 600px; margin: 0 auto; background: #FFFFFF; border-radius: 14px; border: 1px solid #ECE9E6; overflow: hidden;">
    <div style="background: #F4763F; padding: 20px 24px; color: #FFFFFF;">
      <div style="font-size: 18px; font-weight: bold;">{{ $setting->company_name }}</div>
      <div style="font-size: 13px; opacity: 0.92; margin-top: 2px;">Giấy chứng nhận bảo hiểm điện tử</div>
    </div>

    <div style="padding: 24px; font-size: 15px; line-height: 1.6;">
      <p style="margin-top: 0;">Xin chào <strong>{{ $order->owner_name }}</strong>,</p>
      <p>
        Đơn hàng <strong>{{ $order->order_code }}</strong> của bạn đã được thanh toán thành công.
        {{ $setting->company_name }} gửi đính kèm file PDF Giấy chứng nhận bảo hiểm điện tử có mã QR trong email này.
      </p>

      <div style="background: #FFF6F0; border: 1px solid #F6C9B3; border-radius: 10px; padding: 14px 16px; margin: 16px 0;">
        <div><strong>Số Giấy chứng nhận:</strong> {{ $certificate->certificate_number }}</div>
        <div>
          <strong>Sản phẩm:</strong>
          {{ $order->isTravel() ? 'Bảo hiểm du lịch trong nước (' . $order->travel_package_name . ')' : 'Bảo hiểm bắt buộc TNDS chủ xe máy (' . $order->vehicle_type_name . ')' }}
        </div>
        @if ($order->isTravel())
          <div><strong>Chuyến đi:</strong> {{ $order->destination }} · {{ $order->travelers_count }} người · {{ $order->trip_days }} ngày</div>
        @else
          <div><strong>Biển số xe:</strong> {{ $order->license_plate ?: 'CHƯA CẤP' }}</div>
        @endif
        <div><strong>Hiệu lực:</strong> {{ $order->start_date->format('d/m/Y') }} – {{ $order->end_date->format('d/m/Y') }}</div>
        <div><strong>Tổng phí đã thanh toán:</strong> {{ number_format($order->total_amount, 0, ',', '.') }} đ</div>
      </div>

      <p style="margin: 18px 0;">
        <a href="{{ $lookupUrl }}" style="display: inline-block; padding: 12px 22px; background: #B8430F; color: #FFFFFF; text-decoration: none; border-radius: 999px; font-weight: bold;">
          Tra cứu hiệu lực giấy chứng nhận
        </a>
      </p>

      <p style="font-size: 13px; color: #6B6B6B; margin-bottom: 0;">
        Cần hỗ trợ hoặc bồi thường? Vui lòng gọi Hotline 24/7: <strong>{{ $setting->hotline }}</strong>.<br>
        <em>{{ $setting->watermark_text }} (môi trường đồ án thực tập).</em>
      </p>
    </div>
  </div>
</body>
</html>
