<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PhoneOtp;
use App\Services\Otp\OtpManager;
use App\Support\VietnamPhone;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class PhoneVerificationController extends Controller
{
    public function __construct(private readonly OtpManager $otpManager)
    {
    }

    public function sendOtp(Request $request): JsonResponse
    {
        $normalizedPhone = VietnamPhone::normalize($request->input('phone'));
        $request->merge(['phone' => $normalizedPhone]);

        $validated = $request->validate([
            'phone' => ['required', 'string', 'regex:'.VietnamPhone::REGEX],
        ], [
            'phone.required' => 'Vui lòng nhập số điện thoại cần xác thực.',
            'phone.regex' => 'Số điện thoại không đúng đầu số nhà mạng Việt Nam (10 số).',
        ]);

        $user = $request->user();
        $phone = $validated['phone'];
        $cooldown = (int) config('otp.resend_cooldown_seconds', 30);

        $recentOtp = PhoneOtp::query()
            ->where('user_id', $user->id)
            ->where('phone', $phone)
            ->whereNull('verified_at')
            ->latest('id')
            ->first();

        if ($recentOtp && $recentOtp->created_at->gt(now()->subSeconds($cooldown))) {
            $waitSeconds = max(1, $cooldown - (int) $recentOtp->created_at->diffInSeconds(now()));

            return response()->json([
                'message' => "Vui lòng đợi {$waitSeconds} giây trước khi gửi lại mã OTP.",
                'retry_after_seconds' => $waitSeconds,
            ], 429);
        }

        // Vo hieu hoa cac ma OTP chua dung truoc do cho cung SĐT
        PhoneOtp::query()
            ->where('user_id', $user->id)
            ->where('phone', $phone)
            ->whereNull('verified_at')
            ->update(['expires_at' => now()->subSecond()]);

        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $ttlMinutes = (int) config('otp.ttl_minutes', 5);

        PhoneOtp::query()->create([
            'user_id' => $user->id,
            'phone' => $phone,
            'code_hash' => Hash::make($code),
            'attempts' => 0,
            'expires_at' => now()->addMinutes($ttlMinutes),
        ]);

        $delivery = $this->otpManager->driver()->send($phone, $code, $user->email);

        $response = [
            'message' => "Đã gửi mã OTP 6 số cho số điện thoại {$phone}. Mã có hiệu lực trong {$ttlMinutes} phút.",
            'phone' => $phone,
            'channel' => $delivery['channel'],
            'expires_in_seconds' => $ttlMinutes * 60,
            'resend_cooldown_seconds' => $cooldown,
        ];

        if (isset($delivery['debug_otp'])) {
            $response['debug_otp'] = $delivery['debug_otp'];
        }

        return response()->json($response);
    }

    public function verifyOtp(Request $request): JsonResponse
    {
        $normalizedPhone = VietnamPhone::normalize($request->input('phone'));
        $request->merge([
            'phone' => $normalizedPhone,
            'code' => is_string($request->input('code')) ? trim($request->input('code')) : $request->input('code'),
        ]);

        $validated = $request->validate([
            'phone' => ['required', 'string', 'regex:'.VietnamPhone::REGEX],
            'code' => ['required', 'string', 'regex:/^\d{6}$/'],
        ], [
            'phone.required' => 'Vui lòng nhập số điện thoại.',
            'phone.regex' => 'Số điện thoại không đúng đầu số nhà mạng Việt Nam.',
            'code.required' => 'Vui lòng nhập mã OTP 6 số.',
            'code.regex' => 'Mã OTP phải gồm đúng 6 chữ số.',
        ]);

        $user = $request->user();
        $phone = $validated['phone'];
        $maxAttempts = (int) config('otp.max_attempts', 5);

        $otp = PhoneOtp::query()
            ->where('user_id', $user->id)
            ->where('phone', $phone)
            ->whereNull('verified_at')
            ->latest('id')
            ->first();

        if (! $otp) {
            return response()->json([
                'message' => 'Bạn chưa yêu cầu mã OTP cho số điện thoại này. Vui lòng bấm Gửi mã OTP.',
                'errors' => ['code' => ['Chưa có mã OTP cho số điện thoại này.']],
            ], 422);
        }

        if ($otp->isExpired()) {
            return response()->json([
                'message' => 'Mã OTP đã hết hạn. Vui lòng bấm Gửi lại mã OTP.',
                'errors' => ['code' => ['Mã OTP đã hết hạn.']],
            ], 422);
        }

        if ($otp->attempts >= $maxAttempts) {
            return response()->json([
                'message' => 'Bạn đã nhập sai quá số lần cho phép. Vui lòng gửi lại mã OTP mới.',
                'errors' => ['code' => ['Đã vượt quá số lần nhập sai OTP.']],
            ], 422);
        }

        if (! Hash::check($validated['code'], $otp->code_hash)) {
            $otp->increment('attempts');
            $remaining = max(0, $maxAttempts - $otp->attempts);

            return response()->json([
                'message' => $remaining > 0
                    ? "Mã OTP không đúng. Bạn còn {$remaining} lần thử."
                    : 'Mã OTP không đúng và đã bị khóa. Vui lòng gửi lại mã OTP mới.',
                'errors' => ['code' => ['Mã OTP không chính xác.']],
            ], 422);
        }

        $now = now();
        $otp->update(['verified_at' => $now]);

        // Luu SDT da xac thuc vao tai khoan de cac lan mua sau khong can xac thuc lai
        $user->update([
            'phone' => $phone,
            'phone_verified_at' => $now,
        ]);
        $user->refresh();

        return response()->json([
            'message' => 'Xác thực số điện thoại thành công.',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'address' => $user->address,
                'phone_verified' => $user->hasVerifiedPhone(),
                'phone_verified_at' => $user->phone_verified_at?->toIso8601String(),
                'notification_settings' => $user->resolvedNotificationSettings(),
                'role' => $user->role,
            ],
        ]);
    }
}
