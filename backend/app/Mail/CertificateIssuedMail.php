<?php

namespace App\Mail;

use App\Models\Certificate;
use App\Models\CompanySetting;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class CertificateIssuedMail extends Mailable
{
    use Queueable, SerializesModels;

    public CompanySetting $setting;

    public function __construct(
        public Certificate $certificate,
        public string $pdfAbsolutePath,
        public string $lookupUrl
    ) {
        $this->certificate->loadMissing(['order.vehicleType', 'order.travelPackage']);
        $this->setting = CompanySetting::current();
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "[{$this->setting->short_name}] Giấy chứng nhận bảo hiểm điện tử {$this->certificate->certificate_number}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.certificate-issued',
            with: [
                'certificate' => $this->certificate,
                'order' => $this->certificate->order,
                'setting' => $this->setting,
                'lookupUrl' => $this->lookupUrl,
            ],
        );
    }

    public function attachments(): array
    {
        return [
            Attachment::fromPath($this->pdfAbsolutePath)
                ->as($this->certificate->certificate_number.'.pdf')
                ->withMime('application/pdf'),
        ];
    }
}
