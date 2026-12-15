<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PhoneOtp;
use App\Support\VietnamPhone;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $this->formatUser($request->user()),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $merge = [];
        if ($request->has('name')) {
            $merge['name'] = is_string($request->input('name')) ? trim($request->input('name')) : $request->input('name');
        }
        if ($request->has('phone')) {
            $merge['phone'] = VietnamPhone::normalize($request->input('phone'));
        }
        if ($request->has('address')) {
            $merge['address'] = is_string($request->input('address')) ? trim($request->input('address')) : $request->input('address');
        }
        if ($merge !== []) {
            $request->merge($merge);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'min:2', 'max:120'],
            'phone' => ['sometimes', 'nullable', 'string', 'regex:'.VietnamPhone::REGEX],
            'address' => ['sometimes', 'nullable', 'string', 'min:5', 'max:255'],
        ], [
            'name.required' => 'Vui lòng nhập họ và tên.',
            'name.min' => 'Họ và tên cần ít nhất 2 ký tự.',
            'phone.regex' => 'Số điện thoại không đúng đầu số nhà mạng Việt Nam (10 số).',
            'address.min' => 'Địa chỉ cần ít nhất 5 ký tự.',
        ]);

        $user = $request->user();
        $updates = [];

        if (array_key_exists('name', $validated)) {
            $updates['name'] = $validated['name'];
        }
        if (array_key_exists('address', $validated)) {
            $updates['address'] = $validated['address'] !== '' ? $validated['address'] : null;
        }
        if (array_key_exists('phone', $validated)) {
            $newPhone = $validated['phone'];
            if ($newPhone !== $user->phone) {
                $updates['phone'] = $newPhone;
                $alreadyVerifiedOtp = $newPhone
                    ? PhoneOtp::query()
                        ->where('user_id', $user->id)
                        ->where('phone', $newPhone)
                        ->whereNotNull('verified_at')
                        ->latest('verified_at')
                        ->first()
                    : null;
                $updates['phone_verified_at'] = $alreadyVerifiedOtp?->verified_at;
            }
        }

        if ($updates !== []) {
            $user->update($updates);
            $user->refresh();
        }

        return response()->json([
            'message' => 'Đã lưu thông tin cá nhân.',
            'user' => $this->formatUser($user),
        ]);
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'max:100', 'confirmed'],
        ], [
            'current_password.required' => 'Vui lòng nhập mật khẩu hiện tại.',
            'password.required' => 'Vui lòng nhập mật khẩu mới.',
            'password.min' => 'Mật khẩu mới cần ít nhất 8 ký tự.',
            'password.confirmed' => 'Xác nhận mật khẩu mới không khớp.',
        ]);

        $user = $request->user();

        if (! Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'message' => 'Mật khẩu hiện tại không đúng.',
                'errors' => [
                    'current_password' => ['Mật khẩu hiện tại không đúng.'],
                ],
            ], 422);
        }

        $user->update([
            'password' => $validated['password'],
        ]);

        return response()->json([
            'message' => 'Đổi mật khẩu thành công.',
        ]);
    }

    public function notificationSettings(Request $request): JsonResponse
    {
        return response()->json([
            'notification_settings' => $request->user()->resolvedNotificationSettings(),
        ]);
    }

    public function updateNotificationSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email_certificate' => ['sometimes', 'boolean'],
            'email_order_status' => ['sometimes', 'boolean'],
            'email_expiry_reminder' => ['sometimes', 'boolean'],
            'reminder_days_before' => ['sometimes', 'integer', Rule::in([7, 15, 30])],
            'otp_security_alert' => ['sometimes', 'boolean'],
            'email_promotions' => ['sometimes', 'boolean'],
        ], [
            'reminder_days_before.in' => 'Số ngày nhắc trước hết hạn chỉ hỗ trợ 7, 15 hoặc 30 ngày.',
        ]);

        $user = $request->user();
        $merged = array_merge($user->resolvedNotificationSettings(), $validated);

        $user->update([
            'notification_settings' => $merged,
        ]);
        $user->refresh();

        return response()->json([
            'message' => 'Đã lưu cài đặt thông báo.',
            'notification_settings' => $user->resolvedNotificationSettings(),
            'user' => $this->formatUser($user),
        ]);
    }

    private function formatUser($user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'address' => $user->address,
            'phone_verified' => $user->hasVerifiedPhone(),
            'phone_verified_at' => $user->phone_verified_at?->toIso8601String(),
            'notification_settings' => $user->resolvedNotificationSettings(),
            'role' => $user->role,
        ];
    }
}
