<?php

namespace App\Jobs;

use App\Models\Certificate;
use App\Services\CertificateService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class IssueCertificateJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var array<int, int> */
    public array $backoff = [5, 15, 30];

    public function __construct(public readonly int $certificateId)
    {
    }

    public function handle(CertificateService $certificateService): void
    {
        $certificate = Certificate::query()
            ->with(['order.user', 'order.vehicleType', 'order.travelPackage'])
            ->find($this->certificateId);

        if (! $certificate || ! $certificate->order) {
            return;
        }

        // 1. Sinh file PDF co ma QR & watermark luu tai storage/app/gcn/{so_gcn}.pdf
        $certificateService->generatePdf($certificate);

        // 2. Kiem tra cai dat thong bao cua khach hang -> mac dinh bat gui email GCN
        $userSettings = $certificate->order->user?->resolvedNotificationSettings() ?? [];
        $shouldSendEmail = (bool) ($userSettings['email_certificate'] ?? true);

        if ($shouldSendEmail) {
            SendCertificateEmailJob::dispatch($certificate->id);
        }
    }
}
