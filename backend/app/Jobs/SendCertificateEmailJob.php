<?php

namespace App\Jobs;

use App\Mail\CertificateIssuedMail;
use App\Models\Certificate;
use App\Services\CertificateService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendCertificateEmailJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var array<int, int> */
    public array $backoff = [10, 30, 60];

    public function __construct(
        public readonly int $certificateId,
        public readonly bool $forceSend = false
    ) {
    }

    public function handle(CertificateService $certificateService): void
    {
        $certificate = Certificate::query()
            ->with(['order.user', 'order.vehicleType', 'order.travelPackage'])
            ->find($this->certificateId);

        if (! $certificate || ! $certificate->order) {
            return;
        }

        $order = $certificate->order;
        $pdfPath = $certificateService->ensurePdfExists($certificate);
        $lookupUrl = $certificateService->buildLookupUrl($certificate);

        Mail::to($order->owner_email)->send(
            new CertificateIssuedMail($certificate, $pdfPath, $lookupUrl)
        );

        $certificate->update([
            'email_sent_at' => now(),
            'email_attempts' => ((int) $certificate->email_attempts) + 1,
        ]);
    }
}
