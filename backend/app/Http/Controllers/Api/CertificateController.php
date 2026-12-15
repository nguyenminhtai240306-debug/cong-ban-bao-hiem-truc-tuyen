<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\SendCertificateEmailJob;
use App\Models\Certificate;
use App\Services\CertificateService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class CertificateController extends Controller
{
    public function __construct(private readonly CertificateService $certificateService)
    {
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
