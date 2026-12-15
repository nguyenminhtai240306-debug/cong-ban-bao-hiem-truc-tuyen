<?php

namespace Tests\Feature;

use App\Models\Certificate;
use App\Models\IpnLog;
use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\User;
use App\Models\VehicleType;
use App\Services\Payment\FakePaymentDriver;
use App\Services\Payment\MomoPaymentDriver;
use Database\Seeders\CompanySettingSeeder;
use Database\Seeders\VehicleTypeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class PaymentAndIpnTest extends TestCase
{
    use RefreshDatabase;

    private User $customer;
    private User $otherCustomer;
    private Order $order;

    protected function setUp(): void
    {
        parent::setUp();
        Queue::fake();
        $this->seed([
            CompanySettingSeeder::class,
            VehicleTypeSeeder::class,
        ]);

        config()->set('payment.driver', 'fake');
        config()->set('payment.fake.secret_key', 'test-fake-secret');
        config()->set('payment.momo.partner_code', 'MOMO_TEST');
        config()->set('payment.momo.access_key', 'ACCESS_TEST');
        config()->set('payment.momo.secret_key', 'SECRET_TEST');

        $this->customer = User::query()->create([
            'name' => 'Lê Minh Khoa',
            'email' => 'khoa@example.com',
            'phone' => '0912345678',
            'password' => Hash::make('Customer@123456'),
            'role' => User::ROLE_CUSTOMER,
        ]);

        $this->otherCustomer = User::query()->create([
            'name' => 'Võ Thành Long',
            'email' => 'long@example.com',
            'phone' => '0976123830',
            'password' => Hash::make('Customer@123456'),
            'role' => User::ROLE_CUSTOMER,
        ]);

        $vt = VehicleType::query()->where('code', 'MOTO_OVER_50CC')->firstOrFail();

        $this->order = Order::query()->create([
            'order_code' => 'DH-261214-TEST1',
            'user_id' => $this->customer->id,
            'vehicle_type_id' => $vt->id,
            'vehicle_type_name' => $vt->name,
            'years' => 1,
            'start_date' => now()->toDateString(),
            'end_date' => now()->addYear()->subDay()->toDateString(),
            'unit_price' => 60000,
            'base_fee' => 60000,
            'vat_rate' => 10,
            'vat_amount' => 6000,
            'total_amount' => 66000,
            'owner_name' => 'Lê Minh Khoa',
            'owner_phone' => '0912345678',
            'owner_email' => 'khoa@example.com',
            'owner_address' => '12 Nguyễn Trãi, TP. HCM',
            'license_plate' => '59X1-234.56',
            'policy_rules_version' => 'QT-XM-2027.1',
            'agreed_terms_at' => now(),
            'status' => Order::STATUS_PENDING,
            'expires_at' => now()->addMinutes(30),
        ]);
    }

    public function test_ipn_scenario_1_valid_ipn_marks_order_paid_and_issues_single_certificate(): void
    {
        $driver = app(FakePaymentDriver::class);
        $payload = [
            'orderCode' => $this->order->order_code,
            'requestId' => 'REQ-VALID-01',
            'transId' => 'FAKE-10001',
            'amount' => 66000,
            'resultCode' => 0,
            'message' => 'Success',
        ];
        $payload['signature'] = $driver->signIpnPayload($payload);

        $res = $this->postJson('/api/payments/fake/ipn', $payload);

        $res->assertOk()
            ->assertJsonPath('process_status', IpnLog::PROCESS_PROCESSED);

        $this->assertSame(Order::STATUS_PAID, $this->order->fresh()->status);
        $this->assertNotNull($this->order->fresh()->paid_at);
        $this->assertSame(1, Certificate::query()->where('order_id', $this->order->id)->count());

        $cert = Certificate::query()->where('order_id', $this->order->id)->firstOrFail();
        $this->assertStringStartsWith('ABC-XM-', $cert->certificate_number);
        $this->assertSame(64, strlen($cert->lookup_token));

        $this->assertDatabaseHas('ipn_logs', [
            'order_id' => $this->order->id,
            'signature_valid' => true,
            'process_status' => IpnLog::PROCESS_PROCESSED,
        ]);
    }

    public function test_ipn_scenario_2_invalid_signature_is_rejected_and_logged(): void
    {
        $payload = [
            'orderCode' => $this->order->order_code,
            'requestId' => 'REQ-BADSIG-01',
            'transId' => 'FAKE-99999',
            'amount' => 66000,
            'resultCode' => 0,
            'message' => 'Tampered',
            'signature' => 'invalid-signature-xyz',
        ];

        $this->postJson('/api/payments/fake/ipn', $payload)
            ->assertStatus(400)
            ->assertJsonPath('process_status', IpnLog::PROCESS_INVALID_SIGNATURE);

        $this->assertSame(Order::STATUS_PENDING, $this->order->fresh()->status);
        $this->assertSame(0, Certificate::query()->where('order_id', $this->order->id)->count());
        $this->assertDatabaseHas('ipn_logs', [
            'order_id' => $this->order->id,
            'signature_valid' => false,
            'process_status' => IpnLog::PROCESS_INVALID_SIGNATURE,
        ]);
    }

    public function test_ipn_scenario_3_amount_mismatch_is_rejected_and_does_not_issue_certificate(): void
    {
        $driver = app(FakePaymentDriver::class);
        $payload = [
            'orderCode' => $this->order->order_code,
            'requestId' => 'REQ-WRONGAMT-01',
            'transId' => 'FAKE-20001',
            'amount' => 1000, // Sai so tien so voi 66.000
            'resultCode' => 0,
            'message' => 'Success',
        ];
        $payload['signature'] = $driver->signIpnPayload($payload);

        $this->postJson('/api/payments/fake/ipn', $payload)
            ->assertStatus(400)
            ->assertJsonPath('process_status', IpnLog::PROCESS_AMOUNT_MISMATCH);

        $this->assertSame(Order::STATUS_PENDING, $this->order->fresh()->status);
        $this->assertSame(0, Certificate::query()->where('order_id', $this->order->id)->count());
        $this->assertDatabaseHas('ipn_logs', [
            'order_id' => $this->order->id,
            'signature_valid' => true,
            'process_status' => IpnLog::PROCESS_AMOUNT_MISMATCH,
        ]);
    }

    public function test_ipn_scenario_4_duplicate_ipn_is_idempotent_and_never_issues_two_certificates(): void
    {
        $driver = app(FakePaymentDriver::class);
        $payload = [
            'orderCode' => $this->order->order_code,
            'requestId' => 'REQ-DUP-01',
            'transId' => 'FAKE-30001',
            'amount' => 66000,
            'resultCode' => 0,
            'message' => 'Success',
        ];
        $payload['signature'] = $driver->signIpnPayload($payload);

        $first = $this->postJson('/api/payments/fake/ipn', $payload)
            ->assertOk()
            ->assertJsonPath('process_status', IpnLog::PROCESS_PROCESSED);

        $second = $this->postJson('/api/payments/fake/ipn', $payload)
            ->assertOk()
            ->assertJsonPath('process_status', IpnLog::PROCESS_DUPLICATE_IGNORED);

        $third = $this->postJson('/api/payments/fake/ipn', $payload)
            ->assertOk()
            ->assertJsonPath('process_status', IpnLog::PROCESS_DUPLICATE_IGNORED);

        $this->assertSame($first->json('certificate_number'), $second->json('certificate_number'));
        $this->assertSame($first->json('certificate_number'), $third->json('certificate_number'));
        $this->assertSame(1, Certificate::query()->where('order_id', $this->order->id)->count());
        $this->assertSame(3, IpnLog::query()->where('order_id', $this->order->id)->count());
    }

    public function test_ipn_scenario_5_ipn_arriving_after_order_expired_does_not_issue_certificate(): void
    {
        $this->order->update(['expires_at' => now()->subMinutes(2)]);

        $driver = app(FakePaymentDriver::class);
        $payload = [
            'orderCode' => $this->order->order_code,
            'requestId' => 'REQ-LATE-01',
            'transId' => 'FAKE-40001',
            'amount' => 66000,
            'resultCode' => 0,
            'message' => 'Success',
        ];
        $payload['signature'] = $driver->signIpnPayload($payload);

        $this->postJson('/api/payments/fake/ipn', $payload)
            ->assertStatus(409)
            ->assertJsonPath('process_status', IpnLog::PROCESS_ORDER_EXPIRED);

        $this->assertSame(Order::STATUS_EXPIRED, $this->order->fresh()->status);
        $this->assertSame(0, Certificate::query()->where('order_id', $this->order->id)->count());
        $this->assertDatabaseHas('ipn_logs', [
            'order_id' => $this->order->id,
            'process_status' => IpnLog::PROCESS_ORDER_EXPIRED,
        ]);
    }

    public function test_customer_can_retry_payment_after_cancel_or_fail_within_30_minutes(): void
    {
        $token = $this->customer->createToken('test')->plainTextToken;
        $otherToken = $this->otherCustomer->createToken('other')->plainTextToken;

        // Khach khac khong duoc thanh toan don cua nguoi khac
        $this->withToken($otherToken)
            ->postJson("/api/orders/{$this->order->order_code}/pay")
            ->assertForbidden();

        // Lan 1: tao giao dich va khach bam Huy tren trang gia lap
        $this->app['auth']->forgetGuards();
        $pay1 = $this->withToken($token)
            ->postJson("/api/orders/{$this->order->order_code}/pay")
            ->assertOk()
            ->assertJsonPath('payment.driver', 'fake');

        $this->withToken($token)
            ->postJson('/api/payments/fake/simulate', [
                'order_code' => $this->order->order_code,
                'request_id' => $pay1->json('payment.request_id'),
                'action' => 'cancel',
            ])
            ->assertOk()
            ->assertJsonPath('process_status', IpnLog::PROCESS_PAYMENT_FAILED);

        $this->assertSame(Order::STATUS_FAILED, $this->order->fresh()->status);
        $this->assertTrue($this->order->fresh()->isPayable());

        // Lan 2: thanh toan lai cung don -> Thanh cong
        $pay2 = $this->withToken($token)
            ->postJson("/api/orders/{$this->order->order_code}/pay")
            ->assertOk();

        $this->assertNotSame($pay1->json('payment.request_id'), $pay2->json('payment.request_id'));

        $sim2 = $this->withToken($token)
            ->postJson('/api/payments/fake/simulate', [
                'order_code' => $this->order->order_code,
                'request_id' => $pay2->json('payment.request_id'),
                'action' => 'success',
            ])
            ->assertOk()
            ->assertJsonPath('process_status', IpnLog::PROCESS_PROCESSED);

        $this->assertNotEmpty($sim2->json('certificate_number'));
        $this->assertSame(Order::STATUS_PAID, $this->order->fresh()->status);
        $this->assertSame(2, PaymentTransaction::query()->where('order_id', $this->order->id)->count());
        $this->assertSame(1, Certificate::query()->where('order_id', $this->order->id)->count());

        // Don da thanh toan -> goi /pay lan nua phai tra 409
        $this->withToken($token)
            ->postJson("/api/orders/{$this->order->order_code}/pay")
            ->assertStatus(409);
    }

    public function test_momo_ipn_driver_verifies_hmac_and_extra_data(): void
    {
        $momoDriver = app(MomoPaymentDriver::class);
        $extraData = base64_encode(json_encode(['order_code' => $this->order->order_code]));

        $payload = [
            'partnerCode' => 'MOMO_TEST',
            'orderId' => $this->order->order_code.'-R1',
            'requestId' => 'MOMO-REQ-1',
            'amount' => 66000,
            'orderInfo' => 'Thanh toan bao hiem',
            'orderType' => 'momo_wallet',
            'transId' => 3141877,
            'resultCode' => 0,
            'message' => 'Successful.',
            'payType' => 'qr',
            'responseTime' => 1765700000000,
            'extraData' => $extraData,
        ];
        $payload['signature'] = $momoDriver->signIpnPayload($payload);

        $this->postJson('/api/payments/momo/ipn', $payload)
            ->assertOk()
            ->assertJsonPath('process_status', IpnLog::PROCESS_PROCESSED)
            ->assertJsonPath('order_code', $this->order->order_code);

        $this->assertSame(Order::STATUS_PAID, $this->order->fresh()->status);
        $this->assertSame(1, Certificate::query()->where('order_id', $this->order->id)->count());
    }
}
