<?php

namespace App\Services;

use App\Models\Certificate;
use App\Models\CompanySetting;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\File;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class CertificateService
{
    public function buildLookupUrl(Certificate $certificate): string
    {
        $frontendUrl = rtrim((string) config('app.frontend_url', 'http://localhost:5173'), '/');

        return "{$frontendUrl}/TraCuu?token={$certificate->lookup_token}";
    }

    public function generateQrSvg(Certificate $certificate, int $size = 160): string
    {
        return (string) QrCode::format('svg')
            ->size($size)
            ->margin(1)
            ->errorCorrection('M')
            ->generate($this->buildLookupUrl($certificate));
    }

    public function generateQrDataUri(Certificate $certificate, int $size = 160): string
    {
        $svg = $this->generateQrSvg($certificate, $size);

        return 'data:image/svg+xml;base64,'.base64_encode($svg);
    }

    public function relativePathFor(Certificate $certificate): string
    {
        return 'gcn/'.$certificate->certificate_number.'.pdf';
    }

    public function absolutePathFor(Certificate $certificate): string
    {
        $relative = $certificate->pdf_path ?: $this->relativePathFor($certificate);

        return storage_path('app/'.$relative);
    }

    /**
     * Sinh file PDF Giay chung nhan dien tu co ma QR + watermark va luu vao storage/app/gcn/.
     */
    public function generatePdf(Certificate $certificate): string
    {
        $certificate->loadMissing(['order.vehicleType', 'order.travelPackage']);
        $order = $certificate->order;
        $setting = CompanySetting::current();

        $lookupUrl = $this->buildLookupUrl($certificate);
        $qrDataUri = $this->generateQrDataUri($certificate, 150);

        $pdf = Pdf::loadView('pdf.certificate', [
            'certificate' => $certificate,
            'order' => $order,
            'setting' => $setting,
            'lookupUrl' => $lookupUrl,
            'qrDataUri' => $qrDataUri,
        ])->setPaper('a4', 'portrait');

        $relativePath = $this->relativePathFor($certificate);
        $absolutePath = storage_path('app/'.$relativePath);

        File::ensureDirectoryExists(dirname($absolutePath));
        File::put($absolutePath, $pdf->output());

        if ($certificate->pdf_path !== $relativePath) {
            $certificate->update(['pdf_path' => $relativePath]);
        }

        return $absolutePath;
    }

    public function ensurePdfExists(Certificate $certificate): string
    {
        $absolutePath = $this->absolutePathFor($certificate);
        if ($certificate->pdf_path && File::exists($absolutePath)) {
            return $absolutePath;
        }

        return $this->generatePdf($certificate);
    }
}
