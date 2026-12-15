<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\SendCertificateEmailJob;
use App\Models\Certificate;
use App\Models\CompanySetting;
use App\Models\Order;
use App\Services\CertificateService;
use App\Support\PiiMasker;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class CertificateController extends Controller
{
    public function __construct(private readonly CertificateService $certificateService)
    {
    }

    /**
     * CN6: Tra cuu cong khai theo ma QR (token), so GCN (code) hoac bien so xe (plate).
     * Bat buoc che PII (ten, SDT, bien so) va gioi han toc do 10 lan/gio theo IP.
     */
    public function lookup(Request $request): JsonResponse
    {
        $token = trim((string) $request->query('token', ''));
        $code = mb_strtoupper(trim((string) ($request->query('code') ?? $request->query('certificate_number') ?? '')));
        $plate = mb_strtoupper(trim((string) ($request->query('plate') ?? $request->query('license_plate') ?? '')));

        if ($token === '' && $code === '' && $plate === '') {
            return response()->json([
                'message' => 'Vui lòng nhập số giấy chứng nhận, biển số xe hoặc quét mã QR để tra cứu.',
                'errors' => [
                    'query' => ['Vui lòng nhập thông tin cần tra cứu.'],
                ],
            ], 422);
        }

        $query = Certificate::query()
            ->with(['order.vehicleType', 'order.travelPackage'])
            ->whereHas('order', fn ($q) => $q->where('status', Order::STATUS_PAID));

        if ($token !== '') {
            $certificate = $query->where('lookup_token', $token)->first();
        } elseif ($code !== '') {
            $certificate = $query->where('certificate_number', $code)->first();
        } else {
            $compactPlate = preg_replace('/[^A-Z0-9]/', '', $plate) ?: '';
            if ($compactPlate === '') {
                return response()->json([
                    'message' => 'Biển số xe không hợp lệ.',
                ], 422);
            }

            $certificate = $query
                ->whereHas('order', function ($q) use ($plate, $compactPlate) {
                    $q->where('license_plate', $plate)
                        ->orWhereRaw("REPLACE(REPLACE(REPLACE(UPPER(license_plate), '-', ''), '.', ''), ' ', '') = ?", [$compactPlate]);
                })
                ->latest('issued_at')
                ->first();
        }

        if (! $certificate || ! $certificate->order) {
            return response()->json([
                'message' => 'Không tìm thấy giấy chứng nhận khớp với thông tin đã nhập.',
            ], 404);
        }

        $order = $certificate->order;
        $setting = CompanySetting::current();
        $validityStatus = $certificate->validityStatus();
        $validityLabel = match ($validityStatus) {
            'active' => 'Còn hiệu lực',
            'pending_effective' => 'Chờ hiệu lực',
            default => 'Hết hạn',
        };

        $isTravel = $order->isTravel();

        return response()->json([
            'certificate' => [
                'certificate_number' => $certificate->certificate_number,
                'product_type' => $order->product_type ?? Order::PRODUCT_MOTORBIKE,
                'product_name' => $isTravel
                    ? 'Bảo hiểm du lịch trong nước · '.($order->travel_package_name ?: 'Gói du lịch')
                    : 'TNDS bắt buộc chủ xe máy',
                'vehicle_type_name' => $isTravel ? null : $order->vehicle_type_name,
                'destination' => $isTravel ? $order->destination : null,
                'travelers_count' => $isTravel ? (int) $order->travelers_count : null,
                'trip_days' => $isTravel ? (int) $order->trip_days : null,
                'owner_name_masked' => PiiMasker::maskName($order->owner_name),
                'owner_phone_masked' => PiiMasker::maskPhone($order->owner_phone),
                'license_plate_masked' => $isTravel ? null : PiiMasker::maskPlate($order->license_plate),
                'start_date_formatted' => $order->start_date->format('d/m/Y'),
                'end_date_formatted' => $order->end_date->format('d/m/Y'),
                'validity_status' => $validityStatus,
                'validity_label' => $validityLabel,
                'issued_at_formatted' => $certificate->issued_at->format('H:i \\n\\g\\à\\y d/m/Y'),
                'checked_at_formatted' => now()->format('H:i \\n\\g\\à\\y d/m/Y'),
                'watermark_text' => $setting->watermark_text,
                'company_short_name' => $setting->short_name,
            ],
        ]);
    }

    public function download(Request $request, string $certificateNumber): BinaryFileResponse|JsonResponse
    {
        $certificate = Certificate::query()
            ->with(['order.vehicleType', 'order.travelPackage'])
            ->where('certificate_number', $certificateNumber)
            ->first();

        if (! $certificate || ! $certificate->order) {
            return response()->json([
                'message' => 'Không tìm thấy giấy chứng nhận.',
            ], 404);
        }

        $user = $request->user();
        if ($certificate->order->user_id !== $user->id && ! $user->isAdmin()) {
            return response()->json([
                'message' => 'Bạn không có quyền tải giấy chứng nhận này.',
            ], 403);
        }

        $absolutePath = $this->certificateService->ensurePdfExists($certificate);

        return response()->download(
            $absolutePath,
            $certificate->certificate_number.'.pdf',
            ['Content-Type' => 'application/pdf']
        );
    }

    public function resendEmail(Request $request, string $certificateNumber): JsonResponse
    {
        $certificate = Certificate::query()
            ->with('order')
            ->where('certificate_number', $certificateNumber)
            ->first();

        if (! $certificate || ! $certificate->order) {
            return response()->json([
                'message' => 'Không tìm thấy giấy chứng nhận.',
            ], 404);
        }

        $user = $request->user();
        if ($certificate->order->user_id !== $user->id && ! $user->isAdmin()) {
            return response()->json([
                'message' => 'Bạn không có quyền gửi lại email cho giấy chứng nhận này.',
            ], 403);
        }

        SendCertificateEmailJob::dispatch($certificate->id, true);

        return response()->json([
            'message' => "Đã gửi yêu cầu gửi lại Giấy chứng nhận tới {$certificate->order->owner_email}. Vui lòng kiểm tra hộp thư sau vài giây.",
            'certificate_number' => $certificate->certificate_number,
            'email' => $certificate->order->owner_email,
        ]);
    }
}
