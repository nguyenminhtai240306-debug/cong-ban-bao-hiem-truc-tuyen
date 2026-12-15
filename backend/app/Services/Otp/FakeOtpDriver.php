<?php

namespace App\Services\Otp;

use Illuminate\Support\Facades\Mail;

class FakeOtpDriver implements OtpDriverInterface
{
    public function driverName(): string
    {
        return 'fake';
    }

    public function send(string $phone, string $code, ?string $fallbackEmail = null): array
    {
        $sentViaMailpit = false;

        if ($fallbackEmail) {
            try {
                Mail::raw(
                    "Mã xác thực OTP cho số điện thoại {$phone} của bạn là: {$code}\n"
                    ."Mã có hiệu lực trong ".config('otp.ttl_minutes', 5)." phút.\n"
                    ."(Bản thử nghiệm - Bảo hiểm ABC)",
                    function ($message) use ($fallbackEmail, $phone) {
                        $message->to($fallbackEmail)
                            ->subject("[Bảo hiểm ABC] Mã OTP xác thực SĐT {$phone}");
                    }
                );
                $sentViaMailpit = true;
            } catch (\Throwable) {
                // Neu Mailpit tam chua bat khi chay ngoai Docker, van cho phep xac thuc qua debug_otp local
            }
        }

        $result = [
            'channel' => $sentViaMailpit ? 'mailpit_and_sandbox' : 'sandbox',
        ];

        if (config('otp.expose_debug_code', true) && app()->environment(['local', 'testing'])) {
            $result['debug_otp'] = $code;
        }

        return $result;
    }
}
