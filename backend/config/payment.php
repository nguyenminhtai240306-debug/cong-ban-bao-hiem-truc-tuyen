<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Active Payment Driver
    |--------------------------------------------------------------------------
    | Supported: "fake" (local/test without ngrok), "momo" (MoMo Sandbox)
    */
    'driver' => env('PAYMENT_DRIVER', 'fake'),

    'frontend_url' => env('FRONTEND_URL', 'http://localhost:5173'),

    'order_hold_minutes' => (int) env('ORDER_HOLD_MINUTES', 30),

    'fake' => [
        'secret_key' => env('FAKE_PAYMENT_SECRET', 'fake-momo-hmac-secret-key'),
    ],

    'momo' => [
        'partner_code' => env('MOMO_PARTNER_CODE', ''),
        'access_key' => env('MOMO_ACCESS_KEY', ''),
        'secret_key' => env('MOMO_SECRET_KEY', ''),
        'endpoint' => env('MOMO_ENDPOINT', 'https://test-payment.momo.vn/v2/gateway/api/create'),
        'redirect_url' => env('MOMO_REDIRECT_URL', 'http://localhost:5173/KetQua'),
        'ipn_url' => env('MOMO_IPN_URL', ''),
    ],
];
