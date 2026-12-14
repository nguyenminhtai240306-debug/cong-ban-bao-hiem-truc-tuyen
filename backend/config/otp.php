<?php

return [
    /*
    |--------------------------------------------------------------------------
    | OTP Delivery Driver
    |--------------------------------------------------------------------------
    | Supported: "fake" (gui vao Mailpit + tra debug_otp o local/testing)
    | Sau nay de dang bo sung "esms", "speedsms", "zalo_zns" ma khong sua luong.
    */
    'driver' => env('OTP_DRIVER', 'fake'),

    'ttl_minutes' => (int) env('OTP_TTL_MINUTES', 5),

    'max_attempts' => (int) env('OTP_MAX_ATTEMPTS', 5),

    'resend_cooldown_seconds' => (int) env('OTP_RESEND_COOLDOWN_SECONDS', 30),

    'expose_debug_code' => (bool) env('OTP_EXPOSE_DEBUG_CODE', true),
];
