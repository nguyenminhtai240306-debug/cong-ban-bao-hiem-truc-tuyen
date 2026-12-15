<?php

namespace App\Services\Payment;

use App\Jobs\IssueCertificateJob;
use App\Models\Certificate;
use App\Models\IpnLog;
use App\Models\Order;
use App\Models\PaymentTransaction;
use Illuminate\Support\Facades\DB;

class PaymentIpnService
{
    public function __construct(private readonly PaymentManager $paymentManager)
    {
    }

    /**
     * Xu ly thong bao ket qua thanh toan (IPN) tu cong thanh toan.
     * - Luu toan bo IPN vao bang ipn_logs (ke ca sai chu ky).
     * - Kiem tra chu ky HMAC, ma don, so tien, han giu don 30 phut.
     * - Khoa dong bang lockForUpdate() trong transaction de chong cap trung GCN.
     *
     * @return array{http_status: int, process_status: string, message: string, order_code: ?string, certificate_number: ?string}
     */
    public function handle(string $driverName, array $payload): array
    {
        $driver = $this->paymentManager->driver($driverName);
        $parsed = $driver->parseIpnPayload($payload);
        $signatureValid = $driver->verifyIpnSignature($payload);

        if (! $signatureValid) {
            $orderId = $parsed['order_code']
                ? Order::query()->where('order_code', $parsed['order_code'])->value('id')
                : null;

            $this->recordLog(
                driverName: $driver->driverName(),
                parsed: $parsed,
                payload: $payload,
                orderId: $orderId,
                signatureValid: false,
                processStatus: IpnLog::PROCESS_INVALID_SIGNATURE,
                note: 'Từ chối IPN do chữ ký HMAC không hợp lệ.'
            );

            return [
                'http_status' => 400,
                'process_status' => IpnLog::PROCESS_INVALID_SIGNATURE,
                'message' => 'Chữ ký IPN không hợp lệ.',
                'order_code' => $parsed['order_code'],
                'certificate_number' => null,
            ];
        }

        return DB::transaction(function () use ($driver, $parsed, $payload) {
            $order = $parsed['order_code']
                ? Order::query()->where('order_code', $parsed['order_code'])->lockForUpdate()->first()
                : null;

            if (! $order) {
                $this->recordLog(
                    driverName: $driver->driverName(),
                    parsed: $parsed,
                    payload: $payload,
                    orderId: null,
                    signatureValid: true,
                    processStatus: IpnLog::PROCESS_ORDER_NOT_FOUND,
                    note: 'Không tìm thấy đơn hàng khớp mã đơn từ IPN.'
                );

                return [
                    'http_status' => 404,
                    'process_status' => IpnLog::PROCESS_ORDER_NOT_FOUND,
                    'message' => 'Không tìm thấy đơn hàng.',
                    'order_code' => $parsed['order_code'],
                    'certificate_number' => null,
                ];
            }

            // 1. Chong xu ly lap (idempotent): don da thanh toan hoac da co GCN -> bo qua, khong cap them GCN
            $existingCert = Certificate::query()->where('order_id', $order->id)->first();
            if ($order->status === Order::STATUS_PAID || $existingCert !== null) {
                $this->recordLog(
                    driverName: $driver->driverName(),
                    parsed: $parsed,
                    payload: $payload,
                    orderId: $order->id,
                    signatureValid: true,
                    processStatus: IpnLog::PROCESS_DUPLICATE_IGNORED,
                    note: 'Bỏ qua IPN lặp lại, đơn đã được xử lý trước đó.'
                );

                return [
                    'http_status' => 200,
                    'process_status' => IpnLog::PROCESS_DUPLICATE_IGNORED,
                    'message' => 'IPN đã được xử lý trước đó.',
                    'order_code' => $order->order_code,
                    'certificate_number' => $existingCert?->certificate_number,
                ];
            }

            // 2. Doi chieu so tien: sai so tien -> tu choi, khong chuyen trang thai don
            if ($parsed['amount'] === null || (int) $parsed['amount'] !== (int) $order->total_amount) {
                $this->recordLog(
                    driverName: $driver->driverName(),
                    parsed: $parsed,
                    payload: $payload,
                    orderId: $order->id,
                    signatureValid: true,
                    processStatus: IpnLog::PROCESS_AMOUNT_MISMATCH,
                    note: sprintf(
                        'Số tiền IPN (%s) không khớp tổng đơn (%d).',
                        $parsed['amount'] === null ? 'null' : (string) $parsed['amount'],
                        (int) $order->total_amount
                    )
                );

                return [
                    'http_status' => 400,
                    'process_status' => IpnLog::PROCESS_AMOUNT_MISMATCH,
                    'message' => 'Số tiền thanh toán không khớp với đơn hàng.',
                    'order_code' => $order->order_code,
                    'certificate_number' => null,
                ];
            }

            // 3. Kiem tra han giu don 30 phut: don da het han -> khong cap GCN
            if ($order->status === Order::STATUS_EXPIRED || $order->expires_at->isPast()) {
                if ($order->status !== Order::STATUS_EXPIRED) {
                    $order->update(['status' => Order::STATUS_EXPIRED]);
                }

                $this->recordLog(
                    driverName: $driver->driverName(),
                    parsed: $parsed,
                    payload: $payload,
                    orderId: $order->id,
                    signatureValid: true,
                    processStatus: IpnLog::PROCESS_ORDER_EXPIRED,
                    note: 'IPN đến sau khi đơn đã hết hạn giữ chỗ (30 phút), không cấp GCN.'
                );

                return [
                    'http_status' => 409,
                    'process_status' => IpnLog::PROCESS_ORDER_EXPIRED,
                    'message' => 'Đơn hàng đã hết hạn thanh toán.',
                    'order_code' => $order->order_code,
                    'certificate_number' => null,
                ];
            }

            $transaction = $this->findTransaction($order, $parsed['request_id']);

            // 4. Thanh toan that bai hoac khach huy giua chung -> cho thanh toan lai cung don khi con han
            if (! $parsed['is_success']) {
                $txStatus = $parsed['is_cancelled']
                    ? PaymentTransaction::STATUS_CANCELLED
                    : PaymentTransaction::STATUS_FAILED;

                if ($transaction) {
                    $transaction->update([
                        'status' => $txStatus,
                        'gateway_trans_id' => $parsed['gateway_trans_id'] ?: $transaction->gateway_trans_id,
                        'result_code' => $parsed['result_code'],
                        'message' => $parsed['message'] ?: ($parsed['is_cancelled'] ? 'Khách hàng hủy giao dịch.' : 'Thanh toán thất bại.'),
                    ]);
                }

                $order->update(['status' => Order::STATUS_FAILED]);

                $this->recordLog(
                    driverName: $driver->driverName(),
                    parsed: $parsed,
                    payload: $payload,
                    orderId: $order->id,
                    signatureValid: true,
                    processStatus: IpnLog::PROCESS_PAYMENT_FAILED,
                    note: $parsed['is_cancelled']
                        ? 'Khách hàng hủy thanh toán, đơn vẫn có thể thanh toán lại khi còn hạn.'
                        : 'Cổng thanh toán báo thất bại (resultCode='.$parsed['result_code'].').'
                );

                return [
                    'http_status' => 200,
                    'process_status' => IpnLog::PROCESS_PAYMENT_FAILED,
                    'message' => 'Đã ghi nhận kết quả thanh toán không thành công.',
                    'order_code' => $order->order_code,
                    'certificate_number' => null,
                ];
            }

            // 5. IPN hop le & thanh cong -> cap nhat don + giao dich + cap so GCN duy nhat trong cung transaction
            $now = now();

            if ($transaction) {
                $transaction->update([
                    'status' => PaymentTransaction::STATUS_SUCCEEDED,
                    'gateway_trans_id' => $parsed['gateway_trans_id'] ?: $transaction->gateway_trans_id,
                    'result_code' => $parsed['result_code'],
                    'message' => $parsed['message'] ?: 'Thanh toán thành công.',
                    'paid_at' => $now,
                ]);
            }

            $order->update([
                'status' => Order::STATUS_PAID,
                'paid_at' => $now,
            ]);

            $certificate = Certificate::query()->create([
                'order_id' => $order->id,
                'certificate_number' => $this->generateCertificateNumber($order),
                'lookup_token' => bin2hex(random_bytes(32)),
                'pdf_path' => null,
                'issued_at' => $now,
            ]);

            $certificateId = $certificate->id;
            DB::afterCommit(static function () use ($certificateId) {
                IssueCertificateJob::dispatch($certificateId);
            });

            $this->recordLog(
                driverName: $driver->driverName(),
                parsed: $parsed,
                payload: $payload,
                orderId: $order->id,
                signatureValid: true,
                processStatus: IpnLog::PROCESS_PROCESSED,
                note: 'IPN hợp lệ: đơn chuyển Đã thanh toán và cấp số GCN '.$certificate->certificate_number
            );

            return [
                'http_status' => 200,
                'process_status' => IpnLog::PROCESS_PROCESSED,
                'message' => 'Xác nhận thanh toán thành công.',
                'order_code' => $order->order_code,
                'certificate_number' => $certificate->certificate_number,
            ];
        });
    }

    private function findTransaction(Order $order, ?string $requestId): ?PaymentTransaction
    {
        if ($requestId) {
            $tx = PaymentTransaction::query()
                ->where('order_id', $order->id)
                ->where('request_id', $requestId)
                ->first();
            if ($tx) {
                return $tx;
            }
        }

        return PaymentTransaction::query()
            ->where('order_id', $order->id)
            ->latest('id')
            ->first();
    }

    private function generateCertificateNumber(Order $order): string
    {
        $year = now()->format('y');
        $productCode = $order->isTravel() ? 'DL' : 'XM';
        $prefix = "ABC-{$productCode}-{$year}-";

        $lastNumber = Certificate::query()
            ->where('certificate_number', 'like', $prefix.'%')
            ->orderByDesc('id')
            ->value('certificate_number');

        $seq = 1;
        if (is_string($lastNumber) && preg_match('/(\d+)$/', $lastNumber, $m)) {
            $seq = ((int) $m[1]) + 1;
        }

        do {
            $candidate = $prefix.str_pad((string) $seq, 6, '0', STR_PAD_LEFT);
            $seq++;
        } while (Certificate::query()->where('certificate_number', $candidate)->exists());

        return $candidate;
    }

    private function recordLog(
        string $driverName,
        array $parsed,
        array $payload,
        ?int $orderId,
        bool $signatureValid,
        string $processStatus,
        string $note
    ): void {
        IpnLog::query()->create([
            'order_id' => $orderId,
            'order_code' => $parsed['order_code'],
            'driver' => $driverName,
            'gateway_trans_id' => $parsed['gateway_trans_id'],
            'amount' => $parsed['amount'],
            'result_code' => $parsed['result_code'],
            'signature_valid' => $signatureValid,
            'process_status' => $processStatus,
            'note' => $note,
            'raw_payload' => $payload,
            'received_at' => now(),
        ]);
    }
}
