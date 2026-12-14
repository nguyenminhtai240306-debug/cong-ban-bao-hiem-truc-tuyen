<?php

namespace App\Services\Otp;

interface OtpDriverInterface
{
    public function driverName(): string;

    /**
     * Gui ma OTP 6 so toi so dien thoai (hoac kenh gia lap nhu Mailpit).
     * Tra ve thong tin phu (vi du debug_otp o che do fake local).
     *
     * @return array{channel: string, debug_otp?: string}
     */
    public function send(string $phone, string $code, ?string $fallbackEmail = null): array;
}
