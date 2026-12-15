<?php

namespace App\Services\Payment;

use App\Models\Order;
use App\Models\PaymentTransaction;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class MomoPaymentDriver implements PaymentDriverInterface
{
    public function driverName(): string
    {
        return 'momo';
    }

    public function createPayment(Order $order, PaymentTransaction $transaction): array
    {
        $partnerCode = (string) config('payment.momo.partner_code');
        $accessKey = (string) config('payment.momo.access_key');
        $secretKey = (string) config('payment.momo.secret_key');
        $endpoint = (string) config('payment.momo.endpoint');
        $ipnUrl = (string) config('payment.momo.ipn_url');
        $redirectBase = rtrim((string) config('payment.momo.redirect_url'), '/');

        if ($partnerCode === '' || $accessKey === '' || $secretKey === '' || $ipnUrl === '') {
            throw new RuntimeException(
                'Thiếu cấu hình MoMo Sandbox trong file .env (MOMO_PARTNER_CODE, MOMO_ACCESS_KEY, MOMO_SECRET_KEY, MOMO_IPN_URL).'
            );
        }

        $redirectUrl = $redirectBase.(str_contains($redirectBase, '?') ? '&' : '?').'order='.urlencode($order->order_code);
        $requestType = 'captureWallet';
        $orderInfo = 'Thanh toan bao hiem TNDS xe may '.$order->order_code;
        $extraData = base64_encode(json_encode([
            'order_code' => $order->order_code,
        ]));

        $rawHash = implode('&', [
            'accessKey='.$accessKey,
            'amount='.$transaction->amount,
            'extraData='.$extraData,
            'ipnUrl='.$ipnUrl,
            'orderId='.$transaction->gateway_order_id,
            'orderInfo='.$orderInfo,
            'partnerCode='.$partnerCode,
            'redirectUrl='.$redirectUrl,
            'requestId='.$transaction->request_id,
            'requestType='.$requestType,
        ]);

        $signature = hash_hmac('sha256', $rawHash, $secretKey);

        $body = [
            'partnerCode' => $partnerCode,
            'partnerName' => config('app.name', 'Bao Hiem ABC'),
            'storeId' => 'BaoHiemABC',
            'requestId' => $transaction->request_id,
            'amount' => (int) $transaction->amount,
            'orderId' => $transaction->gateway_order_id,
            'orderInfo' => $orderInfo,
            'redirectUrl' => $redirectUrl,
            'ipnUrl' => $ipnUrl,
            'lang' => 'vi',
            'extraData' => $extraData,
            'requestType' => $requestType,
            'signature' => $signature,
        ];

        $response = Http::timeout(15)->acceptJson()->post($endpoint, $body);
        $json = $response->json() ?? [];

        if (! $response->successful() || empty($json['payUrl'])) {
            $errMsg = $json['message'] ?? 'Không thể khởi tạo giao dịch MoMo Sandbox.';
            throw new RuntimeException($errMsg);
        }

        return [
            'pay_url' => (string) $json['payUrl'],
            'gateway_order_id' => $transaction->gateway_order_id,
            'raw' => $json,
        ];
    }

    public function signIpnPayload(array $payload): string
    {
        $accessKey = (string) config('payment.momo.access_key');
        $secretKey = (string) config('payment.momo.secret_key');

        $rawHash = implode('&', [
            'accessKey='.$accessKey,
            'amount='.($payload['amount'] ?? ''),
            'extraData='.($payload['extraData'] ?? ''),
            'message='.($payload['message'] ?? ''),
            'orderId='.($payload['orderId'] ?? ''),
            'orderInfo='.($payload['orderInfo'] ?? ''),
            'orderType='.($payload['orderType'] ?? ''),
            'partnerCode='.($payload['partnerCode'] ?? ''),
            'payType='.($payload['payType'] ?? ''),
            'requestId='.($payload['requestId'] ?? ''),
            'responseTime='.($payload['responseTime'] ?? ''),
            'resultCode='.($payload['resultCode'] ?? ''),
            'transId='.($payload['transId'] ?? ''),
        ]);

        return hash_hmac('sha256', $rawHash, $secretKey);
    }

    public function verifyIpnSignature(array $payload): bool
    {
        $provided = (string) ($payload['signature'] ?? '');
        $secretKey = (string) config('payment.momo.secret_key');

        if ($provided === '' || $secretKey === '') {
            return false;
        }

        return hash_equals($this->signIpnPayload($payload), $provided);
    }

    public function parseIpnPayload(array $payload): array
    {
        $orderCode = null;

        if (! empty($payload['extraData']) && is_string($payload['extraData'])) {
            $decoded = json_decode((string) base64_decode($payload['extraData'], true), true);
            if (is_array($decoded) && ! empty($decoded['order_code'])) {
                $orderCode = (string) $decoded['order_code'];
            }
        }

        if ($orderCode === null && ! empty($payload['orderId'])) {
            // Ho tro ca truong hop gateway_order_id co hau to retry (DH-261214-ABCDE-R2) hoac trung order_code
            $orderCode = preg_replace('/-R\d+$/', '', (string) $payload['orderId']);
        }

        $resultCode = isset($payload['resultCode']) ? (string) $payload['resultCode'] : '-1';
        $amount = isset($payload['amount']) && is_numeric($payload['amount']) ? (int) $payload['amount'] : null;

        return [
            'order_code' => $orderCode,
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
