<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Services\Payment\FakePaymentDriver;
use App\Services\Payment\PaymentIpnService;
use App\Services\Payment\PaymentManager;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use RuntimeException;

class PaymentController extends Controller
{
    public function __construct(
        private readonly PaymentManager $paymentManager,
        private readonly PaymentIpnService $ipnService,
        private readonly FakePaymentDriver $fakeDriver,
    ) {
    }

    /**
     * Khoi tao hoac thanh toan lai cho mot don hang con han (CN4).
     */
    public function pay(Request $request, string $orderCode): JsonResponse
    {
        $order = Order::query()->where('order_code', $orderCode)->first();

        if (! $order) {
            return response()->json([
                'message' => 'Không tìm thấy đơn hàng.',
            ], 404);
        }

        $user = $request->user();
        if ($order->user_id !== $user->id && ! $user->isAdmin()) {
            return response()->json([
                'message' => 'Bạn không có quyền thanh toán đơn hàng này.',
            ], 403);
        }

        if ($order->status === Order::STATUS_PAID) {
            return response()->json([
                'message' => 'Đơn hàng này đã được thanh toán trước đó.',
            ], 409);
        }

        if ($order->isExpired()) {
            if ($order->status !== Order::STATUS_EXPIRED) {
                $order->update(['status' => Order::STATUS_EXPIRED]);
            }

            return response()->json([
                'message' => 'Đơn hàng đã hết hạn giữ chỗ (30 phút). Vui lòng tạo đơn mới.',
            ], 422);
        }

        $driver = $this->paymentManager->driver();
        $attempt = $order->paymentTransactions()->count() + 1;

        $transaction = PaymentTransaction::query()->create([
            'order_id' => $order->id,
            'driver' => $driver->driverName(),
            'request_id' => 'REQ-'.now()->format('ymdHis').'-'.strtoupper(Str::random(6)),
            'gateway_order_id' => $order->order_code.'-R'.$attempt,
            'amount' => (int) $order->total_amount,
            'status' => PaymentTransaction::STATUS_INITIATED,
        ]);

        try {
            $result = $driver->createPayment($order, $transaction);
        } catch (RuntimeException $e) {
            $transaction->update([
                'status' => PaymentTransaction::STATUS_FAILED,
                'message' => $e->getMessage(),
            ]);

            return response()->json([
                'message' => $e->getMessage(),
            ], 502);
        }

        $transaction->update([
            'pay_url' => $result['pay_url'],
        ]);

        return response()->json([
            'message' => 'Khởi tạo liên kết thanh toán thành công.',
            'payment' => [
                'driver' => $driver->driverName(),
                'order_code' => $order->order_code,
                'request_id' => $transaction->request_id,
                'gateway_order_id' => $transaction->gateway_order_id,
                'amount' => (int) $order->total_amount,
                'pay_url' => $result['pay_url'],
                'expires_at' => $order->expires_at->toIso8601String(),
            ],
        ]);
    }

    /**
     * Endpoint nhan IPN tu MoMo Sandbox.
     */
    public function momoIpn(Request $request): JsonResponse
    {
        $result = $this->ipnService->handle('momo', $request->all());

        return response()->json([
            'process_status' => $result['process_status'],
            'message' => $result['message'],
            'order_code' => $result['order_code'],
            'certificate_number' => $result['certificate_number'],
        ], $result['http_status']);
    }

    /**
     * Endpoint nhan IPN cho che do thanh toan gia lap (fake).
     */
    public function fakeIpn(Request $request): JsonResponse
    {
        $result = $this->ipnService->handle('fake', $request->all());

        return response()->json([
            'process_status' => $result['process_status'],
            'message' => $result['message'],
            'order_code' => $result['order_code'],
            'certificate_number' => $result['certificate_number'],
        ], $result['http_status']);
    }

    /**
     * Trang gia lap MoMo bam nut: Thanh cong / That bai / Huy -> he thong tu ky HMAC va gui IPN ve chinh no.
     */
    public function simulateFake(Request $request): JsonResponse
    {
        if (config('payment.driver') !== 'fake') {
            return response()->json([
                'message' => 'Chế độ thanh toán giả lập hiện đang tắt (PAYMENT_DRIVER != fake).',
            ], 403);
        }

        $validated = $request->validate([
            'order_code' => ['required', 'string', 'max:40'],
            'request_id' => ['nullable', 'string', 'max:80'],
            'action' => ['required', 'string', Rule::in(['success', 'fail', 'cancel'])],
        ]);

        $order = Order::query()->where('order_code', $validated['order_code'])->first();
        if (! $order) {
            return response()->json([
                'message' => 'Không tìm thấy đơn hàng.',
            ], 404);
        }

        $user = $request->user();
        if ($order->user_id !== $user->id && ! $user->isAdmin()) {
            return response()->json([
                'message' => 'Bạn không có quyền thao tác trên đơn hàng này.',
            ], 403);
        }

        $resultCode = match ($validated['action']) {
            'success' => 0,
            'cancel' => 1006,
            default => 1005,
        };

        $message = match ($validated['action']) {
            'success' => 'Thanh toán giả lập thành công',
            'cancel' => 'Khách hàng hủy giao dịch',
            default => 'Thanh toán giả lập thất bại',
        };

        $payload = [
            'orderCode' => $order->order_code,
            'requestId' => $validated['request_id'] ?? $order->paymentTransactions()->latest('id')->value('request_id') ?? '',
            'transId' => 'FAKE-'.now()->format('ymdHis').'-'.random_int(1000, 9999),
            'amount' => (int) $order->total_amount,
            'resultCode' => $resultCode,
            'message' => $message,
        ];
        $payload['signature'] = $this->fakeDriver->signIpnPayload($payload);

        $result = $this->ipnService->handle('fake', $payload);

        return response()->json([
            'process_status' => $result['process_status'],
            'message' => $result['message'],
            'order_code' => $result['order_code'],
            'certificate_number' => $result['certificate_number'],
            'redirect_url' => '/KetQua?order='.urlencode($order->order_code),
        ], $result['http_status'] >= 400 && $result['http_status'] !== 409 ? $result['http_status'] : 200);
    }
}
