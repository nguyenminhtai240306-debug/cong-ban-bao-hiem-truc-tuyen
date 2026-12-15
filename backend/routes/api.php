<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CertificateController;
use App\Http\Controllers\Api\ConfigController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\PhoneVerificationController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\QuoteController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public API (Khach vang lai & Webhook IPN tu cong thanh toan)
|--------------------------------------------------------------------------
*/
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'app' => config('app.name'),
        'payment_driver' => config('payment.driver'),
        'timestamp' => now()->toIso8601String(),
    ]);
});

// CN1 & CN8: Cau hinh doanh nghiep & trang san pham xe may + du lich trong nuoc
Route::get('/config/company', [ConfigController::class, 'company']);
Route::get('/products/motorbike', [ProductController::class, 'motorbike']);
Route::get('/products/motorbike/rules-pdf', [ProductController::class, 'motorbikeRulesPdf']);
Route::get('/products/travel', [ProductController::class, 'travel']);
Route::get('/products/travel/rules-pdf', [ProductController::class, 'travelRulesPdf']);

// CN2: Tinh phi dong tu CSDL & luu bao gia
Route::post('/quotes', [QuoteController::class, 'store']);
Route::get('/quotes/{quoteCode}', [QuoteController::class, 'show']);

// CN6: Tra cuu GCN cong khai (che PII, gioi han 10 lan/gio theo IP)
Route::get('/certificates/lookup', [CertificateController::class, 'lookup'])->middleware('throttle:10,60');

// CN3: Dang ky & dang nhap
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:15,1');
});

// CN4: Webhook IPN tu cong thanh toan (khong qua auth:sanctum, xac thuc bang chu ky HMAC)
Route::prefix('payments')->group(function () {
    Route::post('/momo/ipn', [PaymentController::class, 'momoIpn']);
    Route::post('/fake/ipn', [PaymentController::class, 'fakeIpn']);
});

/*
|--------------------------------------------------------------------------
| Authenticated API (Khach hang & Quan tri vien)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('auth')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::post('/phone/send-otp', [PhoneVerificationController::class, 'sendOtp'])->middleware('throttle:10,1');
        Route::post('/phone/verify-otp', [PhoneVerificationController::class, 'verifyOtp'])->middleware('throttle:15,1');
    });

    // Nhom chuc nang danh cho khach hang da dang nhap (CN3, CN4, CN7)
    Route::middleware('role:customer,admin')->group(function () {
        Route::post('/orders', [OrderController::class, 'store']);
        Route::get('/orders/{orderCode}', [OrderController::class, 'show']);
        Route::post('/orders/{orderCode}/pay', [PaymentController::class, 'pay']);
        Route::post('/payments/fake/simulate', [PaymentController::class, 'simulateFake']);

        // CN5: Tai PDF Giay chung nhan & gui lai email
        Route::get('/certificates/{certificateNumber}/download', [CertificateController::class, 'download']);
        Route::post('/certificates/{certificateNumber}/resend-email', [CertificateController::class, 'resendEmail'])->middleware('throttle:5,1');

        Route::prefix('my')->group(function () {
            Route::get('/profile', [ProfileController::class, 'show']);
            Route::put('/profile', [ProfileController::class, 'update']);
            Route::put('/password', [ProfileController::class, 'updatePassword']);
            Route::get('/notification-settings', [ProfileController::class, 'notificationSettings']);
            Route::put('/notification-settings', [ProfileController::class, 'updateNotificationSettings']);
            Route::get('/orders', [OrderController::class, 'myOrders']);
            Route::get('/contracts', [OrderController::class, 'myContracts']);
        });
    });

    // Nhom chuc nang danh rieng cho quan tri vien (CN8)
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/me', function (Request $request) {
            return response()->json([
                'message' => 'Xác thực quyền quản trị viên hợp lệ.',
                'user' => [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'email' => $request->user()->email,
                    'role' => $request->user()->role,
                ],
            ]);
        });
    });
});
