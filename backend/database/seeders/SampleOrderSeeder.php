<?php

namespace Database\Seeders;

use App\Models\Certificate;
use App\Models\IpnLog;
use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\Quote;
use App\Models\User;
use App\Models\VehicleType;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class SampleOrderSeeder extends Seeder
{
    public function run(): void
    {
        $customer = User::query()->where('email', 'minhkhoa@example.com')->first();
        $vehicleType = VehicleType::query()->where('code', 'MOTO_OVER_50CC')->first();

        if (! $customer || ! $vehicleType) {
            return;
        }

        $startDate = now()->startOfDay();
        $endDate = now()->startOfDay()->addYear()->subDay();

        $quote = Quote::query()->firstOrCreate(
            ['quote_code' => 'BG-270915-0042'],
            [
                'vehicle_type_id' => $vehicleType->id,
                'years' => 1,
                'start_date' => $startDate,
                'end_date' => $endDate,
                'unit_price' => 60000,
                'base_fee' => 60000,
                'vat_rate' => 10.00,
                'vat_amount' => 6000,
                'total_amount' => 66000,
                'expires_at' => now()->addHours(24),
            ]
        );

        $order = Order::query()->firstOrCreate(
            ['order_code' => 'DH-270915-00142'],
            [
                'user_id' => $customer->id,
                'quote_id' => $quote->id,
                'vehicle_type_id' => $vehicleType->id,
                'vehicle_type_name' => $vehicleType->name,
                'years' => 1,
                'start_date' => $startDate,
                'end_date' => $endDate,
                'unit_price' => 60000,
                'base_fee' => 60000,
                'vat_rate' => 10.00,
                'vat_amount' => 6000,
                'total_amount' => 66000,
                'owner_name' => 'Lê Minh Khoa',
                'owner_phone' => '0912345678',
                'owner_email' => 'minhkhoa@example.com',
                'owner_address' => '12 Nguyễn Trãi, Phường Bến Thành, TP. Hồ Chí Minh',
                'license_plate' => '59X1-234.56',
                'chassis_number' => null,
                'engine_number' => null,
                'policy_rules_version' => 'QT-XM-2027.1',
                'agreed_terms_at' => now()->subMinutes(10),
                'status' => Order::STATUS_PAID,
                'expires_at' => now()->addMinutes(20),
                'paid_at' => now()->subMinutes(8),
            ]
        );

        PaymentTransaction::query()->firstOrCreate(
            ['request_id' => 'REQ-SAMPLE-270915-00142'],
            [
                'order_id' => $order->id,
                'driver' => 'fake',
                'gateway_order_id' => $order->order_code,
                'gateway_trans_id' => 'MOMO-3141877',
                'amount' => 66000,
                'status' => PaymentTransaction::STATUS_SUCCEEDED,
                'pay_url' => null,
                'result_code' => '0',
                'message' => 'Thanh toán thử thành công',
                'paid_at' => $order->paid_at,
            ]
        );

        if ($order->ipnLogs()->count() === 0) {
            IpnLog::query()->create([
                'order_id' => $order->id,
                'order_code' => $order->order_code,
                'driver' => 'fake',
                'gateway_trans_id' => 'MOMO-3141877',
                'amount' => 66000,
                'result_code' => '0',
                'signature_valid' => true,
                'process_status' => IpnLog::PROCESS_PROCESSED,
                'note' => 'IPN hợp lệ đầu tiên, đã chuyển Đã thanh toán và cấp GCN',
                'raw_payload' => [
                    'orderId' => $order->order_code,
                    'transId' => 'MOMO-3141877',
                    'amount' => 66000,
                    'resultCode' => 0,
                ],
                'received_at' => now()->subMinutes(8),
            ]);

            IpnLog::query()->create([
                'order_id' => $order->id,
                'order_code' => $order->order_code,
                'driver' => 'fake',
                'gateway_trans_id' => 'MOMO-3141877',
                'amount' => 66000,
                'result_code' => '0',
                'signature_valid' => true,
                'process_status' => IpnLog::PROCESS_DUPLICATE_IGNORED,
                'note' => 'Bỏ qua, đơn đã được xử lý trước đó',
                'raw_payload' => [
                    'orderId' => $order->order_code,
                    'transId' => 'MOMO-3141877',
                    'amount' => 66000,
                    'resultCode' => 0,
                ],
                'received_at' => now()->subMinutes(7),
            ]);
        }

        Certificate::query()->firstOrCreate(
            ['order_id' => $order->id],
            [
                'certificate_number' => 'ABC-XM-27-000142',
                'lookup_token' => hash('sha256', 'sample-abc-xm-27-000142-' . Str::slug($order->order_code)),
                'pdf_path' => null,
                'issued_at' => now()->subMinutes(8),
                'email_sent_at' => now()->subMinutes(8),
                'email_attempts' => 1,
            ]
        );
    }
}
