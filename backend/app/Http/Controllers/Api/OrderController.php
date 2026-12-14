<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\CreateOrderRequest;
use App\Models\CompanySetting;
use App\Models\Order;
use App\Models\Quote;
use App\Models\VehicleType;
use App\Services\PricingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    public function __construct(private readonly PricingService $pricingService)
    {
    }

    public function store(CreateOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $quote = null;

        if (! empty($validated['quote_code'])) {
            $quote = Quote::query()->where('quote_code', $validated['quote_code'])->first();
            if (! $quote) {
                return response()->json([
                    'message' => 'Mã báo giá không tồn tại.',
                    'errors' => ['quote_code' => ['Mã báo giá không tồn tại.']],
                ], 422);
            }
            if ($quote->isExpired()) {
                return response()->json([
                    'message' => 'Mã báo giá đã hết hạn. Vui lòng tính phí lại.',
                    'errors' => ['quote_code' => ['Mã báo giá đã hết hạn. Vui lòng tính phí lại.']],
                ], 422);
            }
            if ($quote->start_date->lt(now()->startOfDay())) {
                return response()->json([
                    'message' => 'Ngày bắt đầu hiệu lực trong báo giá đã qua. Vui lòng tính phí lại.',
                    'errors' => ['start_date' => ['Ngày bắt đầu hiệu lực không được nằm trong quá khứ.']],
                ], 422);
            }

            $vehicleType = VehicleType::query()->where('is_active', true)->find($quote->vehicle_type_id);
            if (! $vehicleType) {
                return response()->json([
                    'message' => 'Loại xe trong báo giá hiện không còn áp dụng.',
                    'errors' => ['vehicle_type_id' => ['Loại xe không hợp lệ hoặc đã ngừng áp dụng.']],
                ], 422);
            }

            $years = (int) $quote->years;
            $startDate = $quote->start_date->copy();
        } else {
            $vehicleType = VehicleType::query()
                ->where('is_active', true)
                ->findOrFail($validated['vehicle_type_id']);
            $years = (int) $validated['years'];
            $startDate = Carbon::parse($validated['start_date']);
        }

        // Luon tinh lai phi o backend tu bang phi trong CSDL (khong tin gia client gui len)
        $calc = $this->pricingService->calculate($vehicleType, $years, $startDate);
        $settings = CompanySetting::current();
        $holdMinutes = (int) config('payment.order_hold_minutes', 30);

        $order = Order::query()->create([
            'order_code' => $this->generateOrderCode(),
            'user_id' => $request->user()->id,
            'quote_id' => $quote?->id,
            'vehicle_type_id' => $vehicleType->id,
            'vehicle_type_name' => $vehicleType->name,
            'years' => $calc['years'],
            'start_date' => $calc['start_date']->toDateString(),
            'end_date' => $calc['end_date']->toDateString(),
            'unit_price' => $calc['unit_price'],
            'base_fee' => $calc['base_fee'],
            'vat_rate' => $calc['vat_rate'],
            'vat_amount' => $calc['vat_amount'],
            'total_amount' => $calc['total_amount'],

            'owner_name' => $validated['owner_name'],
            'owner_phone' => $validated['owner_phone'],
            'owner_email' => $validated['owner_email'],
            'owner_address' => $validated['owner_address'],
            'license_plate' => $validated['license_plate'] ?? 'CHƯA CẤP',
            'chassis_number' => $validated['chassis_number'] ?? null,
            'engine_number' => $validated['engine_number'] ?? null,

            'policy_rules_version' => $settings->policy_rules_version,
            'agreed_terms_at' => now(),

            'status' => Order::STATUS_PENDING,
            'expires_at' => now()->addMinutes($holdMinutes),
        ]);

        return response()->json([
            'message' => 'Tạo đơn hàng thành công. Vui lòng thanh toán trong vòng '.$holdMinutes.' phút.',
            'order' => $this->formatOrder($order),
        ], 201);
    }

    public function show(Request $request, string $orderCode): JsonResponse
    {
        $order = Order::query()
            ->with(['certificate', 'quote'])
            ->where('order_code', $orderCode)
            ->first();

        if (! $order) {
            return response()->json([
                'message' => 'Không tìm thấy đơn hàng.',
            ], 404);
        }

        $user = $request->user();
        if ($order->user_id !== $user->id && ! $user->isAdmin()) {
            return response()->json([
                'message' => 'Bạn không có quyền xem đơn hàng này.',
            ], 403);
        }

        // Tu dong cap nhat sang het han neu don pending/failed da qua 30 phut
        if (
            in_array($order->status, [Order::STATUS_PENDING, Order::STATUS_FAILED], true)
            && $order->expires_at->isPast()
        ) {
            $order->update(['status' => Order::STATUS_EXPIRED]);
            $order->refresh();
        }

        return response()->json([
            'order' => $this->formatOrder($order),
        ]);
    }

    private function generateOrderCode(): string
    {
        $prefix = 'DH-'.now()->format('ymd').'-';

        do {
            $code = $prefix.strtoupper(Str::random(5));
        } while (Order::query()->where('order_code', $code)->exists());

        return $code;
    }

    private function formatOrder(Order $order): array
    {
        $remainingSeconds = $order->status === Order::STATUS_PAID
            ? 0
            : max(0, (int) now()->diffInSeconds($order->expires_at, false));

        return [
            'id' => $order->id,
            'order_code' => $order->order_code,
            'quote_code' => $order->quote?->quote_code,
            'vehicle_type_id' => $order->vehicle_type_id,
            'vehicle_type_name' => $order->vehicle_type_name,
            'years' => (int) $order->years,
            'start_date' => $order->start_date->toDateString(),
            'end_date' => $order->end_date->toDateString(),
            'start_date_formatted' => $order->start_date->format('d/m/Y'),
            'end_date_formatted' => $order->end_date->format('d/m/Y'),
            'unit_price' => (int) $order->unit_price,
            'base_fee' => (int) $order->base_fee,
            'vat_rate' => (float) $order->vat_rate,
            'vat_amount' => (int) $order->vat_amount,
            'total_amount' => (int) $order->total_amount,
            'owner_name' => $order->owner_name,
            'owner_phone' => $order->owner_phone,
            'owner_email' => $order->owner_email,
            'owner_address' => $order->owner_address,
            'license_plate' => $order->license_plate,
            'chassis_number' => $order->chassis_number,
            'engine_number' => $order->engine_number,
            'policy_rules_version' => $order->policy_rules_version,
            'agreed_terms_at' => $order->agreed_terms_at->toIso8601String(),
            'status' => $order->status,
            'is_payable' => $order->isPayable(),
            'expires_at' => $order->expires_at->toIso8601String(),
            'expires_at_time' => $order->expires_at->format('H:i'),
            'remaining_seconds' => $remainingSeconds,
            'paid_at' => $order->paid_at?->toIso8601String(),
            'certificate_number' => $order->certificate?->certificate_number,
        ];
    }
}
