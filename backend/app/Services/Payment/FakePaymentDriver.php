<?php

namespace App\Services\Payment;

use App\Models\Order;
use App\Models\PaymentTransaction;

class FakePaymentDriver implements PaymentDriverInterface
{
    public function driverName(): string
    {
        return 'fake';
    }

    public function createPayment(Order $order, PaymentTransaction $transaction): array
    {
        $frontendUrl = rtrim((string) config('payment.frontend_url', 'http://localhost:5173'), '/');
        $payUrl = $frontendUrl.'/ThanhToanGia?order='.urlencode($order->order_code).'&tx='.urlencode($transaction->request_id);

        return [
            'pay_url' => $payUrl,
            'gateway_order_id' => $transaction->gateway_order_id,
            'raw' => [
                'mode' => 'fake',
                'payUrl' => $payUrl,
                'orderId' => $transaction->gateway_order_id,
                'requestId' => $transaction->request_id,
            ],
        ];
    }

    public function signIpnPayload(array $payload): string
    {
        $secret = (string) config('payment.fake.secret_key', 'fake-momo-hmac-secret-key');
        $raw = implode('&', [
            'amount='.($payload['amount'] ?? ''),
            'message='.($payload['message'] ?? ''),
            'orderCode='.($payload['orderCode'] ?? $payload['orderId'] ?? ''),
            'requestId='.($payload['requestId'] ?? ''),
            'resultCode='.($payload['resultCode'] ?? ''),
            'transId='.($payload['transId'] ?? ''),
        ]);

        return hash_hmac('sha256', $raw, $secret);
    }

    public function verifyIpnSignature(array $payload): bool
    {
        $provided = (string) ($payload['signature'] ?? '');
        if ($provided === '') {
            return false;
        }

        return hash_equals($this->signIpnPayload($payload), $provided);
    }

    public function parseIpnPayload(array $payload): array
    {
        $resultCode = isset($payload['resultCode']) ? (string) $payload['resultCode'] : '-1';
        $amount = isset($payload['amount']) && is_numeric($payload['amount']) ? (int) $payload['amount'] : null;

        return [
            'order_code' => isset($payload['orderCode'])
                ? (string) $payload['orderCode']
                : (isset($payload['orderId']) ? (string) $payload['orderId'] : null),
            'request_id' => isset($payload['requestId']) ? (string) $payload['requestId'] : null,
            'gateway_trans_id' => isset($payload['transId']) ? (string) $payload['transId'] : null,
            'amount' => $amount,
            'result_code' => $resultCode,
            'is_success' => $resultCode === '0',
            'is_cancelled' => $resultCode === '1006',
            'message' => (string) ($payload['message'] ?? ''),
        ];
    }
}
