<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CompanySetting;
use App\Models\VehicleType;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class ProductController extends Controller
{
    public function motorbike(): JsonResponse
    {
        $setting = CompanySetting::current();
        $vatRate = (float) $setting->vat_rate;

        $vehicleTypes = VehicleType::query()
            ->active()
            ->get()
            ->map(function (VehicleType $vt) use ($vatRate) {
                $vat = (int) round($vt->annual_price * ($vatRate / 100));

                return [
                    'id' => $vt->id,
                    'code' => $vt->code,
                    'name' => $vt->name,
                    'note' => $vt->note,
                    'annual_price' => (int) $vt->annual_price,
                    'annual_vat' => $vat,
                    'annual_total' => (int) $vt->annual_price + $vat,
                    'sort_order' => (int) $vt->sort_order,
                ];
            })
            ->values();

        $minAnnualTotal = $vehicleTypes->min('annual_total') ?? 0;

        return response()->json([
            'product' => [
                'code' => 'TNDS-XM',
                'badge' => 'Bắt buộc theo Nghị định 67/2023/NĐ-CP',
                'name' => 'Bảo hiểm bắt buộc trách nhiệm dân sự của chủ xe máy',
                'short_name' => 'Bảo hiểm trách nhiệm dân sự chủ xe máy',
                'summary' => 'Bồi thường cho người bị thiệt hại khi xe của bạn gây tai nạn. Chọn loại xe và thời hạn, phí hiện ngay bên phải.',
                'vat_rate' => $vatRate,
                'min_annual_total' => (int) $minAnnualTotal,
                'min_years' => 1,
                'max_years' => 3,
                'policy_rules_version' => $setting->policy_rules_version,
                'rules_pdf_url' => url('/api/products/motorbike/rules-pdf'),
                'benefits' => [
                    [
                        'label' => 'Thiệt hại về sức khỏe, tính mạng',
                        'value' => '150 triệu đồng',
                        'note' => 'tối đa cho mỗi người, mỗi vụ tai nạn',
                    ],
                    [
                        'label' => 'Thiệt hại về tài sản',
                        'value' => '50 triệu đồng',
                        'note' => 'tối đa cho mỗi vụ tai nạn',
                    ],
                    [
                        'label' => 'Khi xảy ra tai nạn',
                        'value' => 'Hotline 24/7',
                        'note' => 'hướng dẫn giữ hiện trường và hồ sơ bồi thường',
                    ],
                ],
                'faqs' => [
                    [
                        'question' => 'Giấy chứng nhận điện tử dùng thay bản giấy được không?',
                        'answer' => 'Được. Khi được kiểm tra, bạn xuất trình file PDF hoặc mã QR trên điện thoại. Người kiểm tra quét mã để xem hiệu lực.',
                    ],
                    [
                        'question' => 'Thanh toán xong bao lâu thì nhận được giấy chứng nhận?',
                        'answer' => 'Thường trong vòng 1 phút. Sau 5 phút chưa thấy email, hãy xem hộp thư rác hoặc tải lại trong mục Hợp đồng của tôi.',
                    ],
                    [
                        'question' => 'Đã trả tiền nhưng mạng bị ngắt thì sao?',
                        'answer' => 'Hệ thống vẫn nhận kết quả trực tiếp từ cổng thanh toán và cấp giấy chứng nhận. Đừng thanh toán lại; hãy kiểm tra email hoặc gọi hotline.',
                    ],
                    [
                        'question' => 'Tôi có thể hủy hợp đồng và được hoàn phí không?',
                        'answer' => 'Gửi yêu cầu qua hotline hoặc trong tài khoản. Nhân viên kiểm tra và hoàn phí theo quy tắc bảo hiểm của sản phẩm.',
                    ],
                ],
            ],
            'vehicle_types' => $vehicleTypes,
        ]);
    }

    public function motorbikeRulesPdf(): Response
    {
        $setting = CompanySetting::current();
        $vehicleTypes = VehicleType::query()->active()->get();

        $pdf = Pdf::loadView('pdf.policy-rules', [
            'setting' => $setting,
            'vehicleTypes' => $vehicleTypes,
        ])->setPaper('a4', 'portrait');

        $filename = $setting->policy_rules_version.'.pdf';

        return $pdf->stream($filename);
    }
}
