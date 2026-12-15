<?php

namespace App\Services\Payment;

use App\Models\Order;
use App\Models\PaymentTransaction;

interface PaymentDriverInterface
{
    public function driverName(): string;

    /**
     * Khoi tao giao dich thanh toan va tra ve pay_url cho trinh duyet chuyen huong.
     *
     * @return array{pay_url: string, gateway_order_id: string, raw: array}
     */
    public function createPayment(Order $order, PaymentTransaction $transaction): array;

    /**
     * Kiem tra chu ky HMAC tu payload IPN.
     */
    public function verifyIpnSignature(array $payload): bool;

    /**
     * Tao chu ky HMAC hop le cho payload IPN (phuc vu che do fake va test tu dong).
     */
    public function signIpnPayload(array $payload): string;

    /**
     * Chuan hoa du lieu IPN ve dinh dang thong nhat de PaymentIpnService xu ly.
     *
     * @return array{
     *   order_code: ?string,
     *   request_id: ?string,
     *   gateway_trans_id: ?string,
     *   amount: ?int,
     *   result_code: string,
     *   is_success: bool,
     *   is_cancelled: bool,
     *   message: string
     * }
     */
    public function parseIpnPayload(array $payload): array;
}
