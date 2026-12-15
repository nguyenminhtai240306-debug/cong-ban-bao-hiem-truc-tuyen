<?php

namespace App\Services\Otp;

use InvalidArgumentException;

class OtpManager
{
    public function __construct(private readonly FakeOtpDriver $fakeDriver)
    {
    }

    public function driver(?string $name = null): OtpDriverInterface
    {
        $selected = strtolower($name ?: (string) config('otp.driver', 'fake'));

        return match ($selected) {
            'fake' => $this->fakeDriver,
            default => throw new InvalidArgumentException("Kênh gửi OTP [{$selected}] chưa được hỗ trợ."),
        };
    }
}
