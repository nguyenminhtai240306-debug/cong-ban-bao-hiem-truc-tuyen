<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\CreateOrderRequest;
use App\Models\CompanySetting;
use App\Models\Order;
use App\Models\PhoneOtp;
use App\Models\Quote;
use App\Models\TravelPackage;
use App\Models\VehicleType;
use App\Services\CertificateService;
use App\Services\PricingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    public function __construct(
        private readonly PricingService $pricingService,
        private readonly CertificateService $certificateService
    ) {
    }

    public function store(CreateOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();
        $ownerPhone = $validated['owner_phone'];

        // Kiem tra SDT da duoc xac thuc bang OTP hay chua
        $verifiedOtp = PhoneOtp::query()
            ->where('user_id', $user->id)
            ->where('phone', $ownerPhone)
            ->whereNotNull('verified_at')
            ->latest('verified_at')
            ->first();

        if (! $user->hasVerifiedPhone($ownerPhone) && ! $verifiedOtp) {
            return response()->json([
                'message' => 'Vui lòng xác thực số điện thoại bằng mã OTP trước khi đặt mua.',
                'errors' => [
                    'owner_phone' => ['Số điện thoại này chưa được xác thực OTP. Vui lòng bấm Gửi mã OTP và xác nhận.'],
                ],
            ], 422);
        }

        $quote = null;
        $productType = $validated['product_type'] ?? Order::PRODUCT_MOTORBIKE;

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
            $productType = $quote->product_type ?: Order::PRODUCT_MOTORBIKE;
        }

        $settings = CompanySetting::current();
        $holdMinutes = (int) config('payment.order_hold_minutes', 30);

        if ($productType === Order::PRODUCT_TRAVEL) {
            if ($quote) {
                $package = TravelPackage::query()->where('is_active', true)->find($quote->travel_package_id);
                if (! $package) {
                    return response()->json([
                        'message' => 'Gói bảo hiểm du lịch trong báo giá hiện không còn áp dụng.',
                        'errors' => ['travel_package_id' => ['Gói bảo hiểm du lịch không hợp lệ hoặc đã ngừng áp dụng.']],
                    ], 422);
                }
                $tripDays = (int) $quote->trip_days;
                $travelersCount = (int) $quote->travelers_count;
                $startDate = $quote->start_date->copy();
            } else {
                $package = TravelPackage::query()->where('is_active', true)->findOrFail($validated['travel_package_id']);
                $tripDays = (int) $validated['trip_days'];
                $travelersCount = (int) $validated['travelers_count'];
                $startDate = Carbon::parse($validated['start_date']);
            }

            // Luon tinh lai phi o backend tu bang travel_packages
            $calc = $this->pricingService->calculateTravel($package, $tripDays, $travelersCount, $startDate);

            $travelers = [];
            if (! empty($validated['travelers']) && is_array($validated['travelers'])) {
                foreach ($validated['travelers'] as $person) {
                    $travelers[] = [
                        'name' => trim((string) ($person['name'] ?? '')),
                        'id_number' => isset($person['id_number']) && trim((string) $person['id_number']) !== ''
                            ? mb_strtoupper(trim((string) $person['id_number']))
                            : null,
                        'dob' => $person['dob'] ?? null,
                    ];
                }
            }
            if ($travelers === []) {
                $travelers[] = [
                    'name' => $validated['owner_name'],
                    'id_number' => null,
                    'dob' => null,
                ];
            }

            $order = Order::query()->create([
                'order_code' => $this->generateOrderCode(),
                'user_id' => $user->id,
                'quote_id' => $quote?->id,
                'product_type' => Order::PRODUCT_TRAVEL,
                'vehicle_type_id' => null,
                'travel_package_id' => $package->id,
                'vehicle_type_name' => null,
                'travel_package_name' => $package->name,
                'years' => null,
                'trip_days' => $calc['trip_days'],
                'travelers_count' => $calc['travelers_count'],
                'destination' => $validated['destination'],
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
                'license_plate' => null,
                'chassis_number' => null,
                'engine_number' => null,
                'travelers' => $travelers,

                'policy_rules_version' => 'QT-DL-2027.1',
                'agreed_terms_at' => now(),

                'status' => Order::STATUS_PENDING,
                'expires_at' => now()->addMinutes($holdMinutes),
            ]);
            $order->load('travelPackage');
        } else {
            if ($quote) {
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

            $order = Order::query()->create([
                'order_code' => $this->generateOrderCode(),
                'user_id' => $user->id,
                'quote_id' => $quote?->id,
                'product_type' => Order::PRODUCT_MOTORBIKE,
                'vehicle_type_id' => $vehicleType->id,
                'travel_package_id' => null,
                'vehicle_type_name' => $vehicleType->name,
                'travel_package_name' => null,
                'years' => $calc['years'],
                'trip_days' => null,
                'travelers_count' => null,
                'destination' => null,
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
                'travelers' => null,

                'policy_rules_version' => $settings->policy_rules_version,
                'agreed_terms_at' => now(),

                'status' => Order::STATUS_PENDING,
                'expires_at' => now()->addMinutes($holdMinutes),
            ]);
        }

        // Tu dong luu SDT (da xac thuc) va dia chi vao tai khoan de cac lan mua sau tu dien san
        $user->update([
            'phone' => $ownerPhone,
            'address' => $validated['owner_address'],
            'phone_verified_at' => $user->phone === $ownerPhone && $user->phone_verified_at
                ? $user->phone_verified_at
                : ($verifiedOtp?->verified_at ?? now()),
        ]);

        return response()->json([
            'message' => 'Tạo đơn hàng thành công. Vui lòng thanh toán trong vòng '.$holdMinutes.' phút.',
            'order' => $this->formatOrder($order),
        ], 201);
    }

    public function show(Request $request, string $orderCode): JsonResponse
    {
        $order = Order::query()
            ->with(['certificate', 'quote', 'paymentTransactions', 'travelPackage'])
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
            'order' => $this->formatOrder($order, includeQr: true),
        ]);
    }

    public function myOrders(Request $request): JsonResponse
    {
        $user = $request->user();

        // Cap nhat tu dong cac don pending/failed qua han 30 phut cua nguoi dung nay
        Order::query()
            ->where('user_id', $user->id)
            ->whereIn('status', [Order::STATUS_PENDING, Order::STATUS_FAILED])
            ->where('expires_at', '<=', now())
            ->update(['status' => Order::STATUS_EXPIRED]);

        $statusFilter = $request->query('status');
        $allowedStatuses = [
            Order::STATUS_PENDING,
            Order::STATUS_PAID,
            Order::STATUS_FAILED,
            Order::STATUS_EXPIRED,
        ];

        $allUserOrders = Order::query()
            ->with(['certificate', 'quote', 'paymentTransactions', 'travelPackage'])
            ->where('user_id', $user->id)
            ->latest('id')
            ->get();

        $counts = [
            'all' => $allUserOrders->count(),
            'pending' => $allUserOrders->where('status', Order::STATUS_PENDING)->count(),
            'paid' => $allUserOrders->where('status', Order::STATUS_PAID)->count(),
            'failed' => $allUserOrders->where('status', Order::STATUS_FAILED)->count(),
            'expired' => $allUserOrders->where('status', Order::STATUS_EXPIRED)->count(),
        ];

        $filtered = in_array($statusFilter, $allowedStatuses, true)
            ? $allUserOrders->where('status', $statusFilter)->values()
            : $allUserOrders;

        return response()->json([
            'counts' => $counts,
            'orders' => $filtered->map(fn (Order $order) => $this->formatOrder($order))->values(),
        ]);
    }

    /**
     * CN7: Danh sach Hop dong cua toi (chi cac don da thanh toan & da duoc cap GCN cua chinh chu).
     */
    public function myContracts(Request $request): JsonResponse
    {
        $user = $request->user();
        $today = now()->startOfDay();

        $paidOrders = Order::query()
            ->with(['certificate', 'vehicleType', 'travelPackage'])
            ->where('user_id', $user->id)
            ->where('status', Order::STATUS_PAID)
            ->whereHas('certificate')
            ->latest('paid_at')
            ->latest('id')
            ->get();

        $contracts = $paidOrders->map(function (Order $order) use ($today) {
            $cert = $order->certificate;
            $rawValidity = $cert->validityStatus($today);
            $validityKey = match ($rawValidity) {
                'active' => 'active',
                'pending_effective' => 'upcoming',
                default => 'expired',
            };

            $daysRemaining = $validityKey === 'active'
                ? max(0, (int) $today->diffInDays($order->end_date->copy()->startOfDay(), false))
                : null;

            $expiringSoon = $validityKey === 'active' && $daysRemaining !== null && $daysRemaining <= 30;

            $validityLabel = match ($validityKey) {
                'active' => $expiringSoon
                    ? ($daysRemaining === 0 ? 'Hết hạn hôm nay' : "Còn {$daysRemaining} ngày")
                    : 'Còn hiệu lực',
                'upcoming' => 'Chờ hiệu lực',
                default => 'Hết hạn',
            };

            $isTravel = $order->isTravel();

            return [
                'order_code' => $order->order_code,
                'certificate_number' => $cert->certificate_number,
                'product_type' => $order->product_type ?? Order::PRODUCT_MOTORBIKE,
                'title' => $isTravel
                    ? 'Du lịch trong nước · '.($order->travel_package_name ?: 'Gói du lịch')
                    : 'TNDS chủ xe máy',
                'object_summary' => $isTravel
                    ? ($order->destination ?: 'Trong nước')." · {$order->travelers_count} người · {$order->trip_days} ngày"
                    : 'Xe '.($order->license_plate ?: 'CHƯA CẤP').' · '.$order->vehicle_type_name,
                'license_plate' => $order->license_plate,
                'destination' => $order->destination,
                'start_date_formatted' => $order->start_date->format('d/m/Y'),
                'end_date_formatted' => $order->end_date->format('d/m/Y'),
                'period' => $order->start_date->format('d/m/Y').' – '.$order->end_date->format('d/m/Y'),
                'total_amount' => (int) $order->total_amount,
                'validity_key' => $validityKey,
                'validity_label' => $validityLabel,
                'days_remaining' => $daysRemaining,
                'expiring_soon' => $expiringSoon,
                'issued_at_formatted' => $cert->issued_at->format('H:i, d/m/Y'),
            ];
        });

        $counts = [
            'all' => $contracts->count(),
            'active' => $contracts->where('validity_key', 'active')->count(),
            'upcoming' => $contracts->where('validity_key', 'upcoming')->count(),
            'expired' => $contracts->where('validity_key', 'expired')->count(),
        ];

        $filter = $request->query('validity');
        $filtered = in_array($filter, ['active', 'upcoming', 'expired'], true)
            ? $contracts->where('validity_key', $filter)->values()
            : $contracts->values();

        $expiringSoonContract = $contracts
            ->where('expiring_soon', true)
            ->sortBy('days_remaining')
            ->first();

        return response()->json([
            'counts' => $counts,
            'expiring_soon' => $expiringSoonContract,
            'contracts' => $filtered,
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

    private function formatOrder(Order $order, bool $includeQr = false): array
    {
        $remainingSeconds = $order->status === Order::STATUS_PAID
            ? 0
            : max(0, (int) now()->diffInSeconds($order->expires_at, false));

        $latestTx = $order->relationLoaded('paymentTransactions')
            ? $order->paymentTransactions->sortByDesc('id')->first()
            : null;

        $cert = $order->relationLoaded('certificate') ? $order->certificate : null;
        $qrDataUri = null;
        $lookupUrl = null;
        if ($cert && $includeQr) {
            $lookupUrl = $this->certificateService->buildLookupUrl($cert);
            $qrDataUri = $this->certificateService->generateQrDataUri($cert, 160);
        } elseif ($cert) {
            $lookupUrl = $this->certificateService->buildLookupUrl($cert);
        }

        return [
            'id' => $order->id,
            'order_code' => $order->order_code,
            'quote_code' => $order->quote?->quote_code,
            'product_type' => $order->product_type ?? Order::PRODUCT_MOTORBIKE,
            'vehicle_type_id' => $order->vehicle_type_id,
            'vehicle_type_name' => $order->vehicle_type_name,
            'travel_package_id' => $order->travel_package_id,
            'travel_package_name' => $order->travel_package_name,
            'travel_package_limits' => $order->travelPackage ? [
                'accident_limit' => $order->travelPackage->accident_limit,
                'medical_limit' => $order->travelPackage->medical_limit,
                'delay_limit' => $order->travelPackage->delay_limit,
            ] : null,
            'years' => $order->years !== null ? (int) $order->years : null,
            'trip_days' => $order->trip_days !== null ? (int) $order->trip_days : null,
            'travelers_count' => $order->travelers_count !== null ? (int) $order->travelers_count : null,
            'destination' => $order->destination,
            'travelers' => $order->travelers,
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
            'paid_at_formatted' => $order->paid_at?->format('H:i, d/m/Y'),
            'payment_driver' => $latestTx?->driver ?? config('payment.driver', 'fake'),
            'certificate_number' => $cert?->certificate_number,
            'certificate_issued_at_formatted' => $cert?->issued_at?->format('H:i \\n\\g\\à\\y d/m/Y'),
            'certificate_lookup_url' => $lookupUrl,
            'certificate_qr_svg_data_uri' => $qrDataUri,
            'certificate_pdf_ready' => (bool) $cert?->pdf_path,
            'certificate_email_sent_at' => $cert?->email_sent_at?->toIso8601String(),
        ];
    }
}
