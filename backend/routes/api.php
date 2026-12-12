<?php

use App\Http\Controllers\Api\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public API (Khach vang lai)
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

Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:15,1');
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
    });

    // Nhom chuc nang danh cho khach hang da dang nhap (CN3, CN7)
    Route::middleware('role:customer,admin')->prefix('my')->group(function () {
        Route::get('/profile', function (Request $request) {
            return response()->json([
                'user' => [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'email' => $request->user()->email,
                    'phone' => $request->user()->phone,
                    'role' => $request->user()->role,
                ],
            ]);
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
