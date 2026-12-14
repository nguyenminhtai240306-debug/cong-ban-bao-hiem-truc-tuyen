<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Quote;
use App\Models\User;
use App\Models\VehicleType;
use Database\Seeders\CompanySettingSeeder;
use Database\Seeders\VehicleTypeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class OrderCreationAndExpiryTest extends TestCase
{
    use RefreshDatabase;

    private User $customerA;
    private User $customerB;
    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([
            CompanySettingSeeder::class,
            VehicleTypeSeeder::class,
        ]);

        $this->customerA = User::query()->create([
            'name' => 'Lê Minh Khoa',
            'email' => 'khoa@example.com',
            'phone' => '0912345678',
            'phone_verified_at' => now(),
            'password' => Hash::make('Customer@123456'),
            'role' => User::ROLE_CUSTOMER,
        ]);

        $this->customerB = User::query()->create([
            'name' => 'Võ Thành Long',
            'email' => 'long@example.com',
            'phone' => '0976123830',
            'password' => Hash::make('Customer@123456'),
            'role' => User::ROLE_CUSTOMER,
        ]);

        $this->admin = User::query()->create([
            'name' => 'Phạm Quốc Anh',
            'email' => 'admin@bhabc.com',
            'password' => Hash::make('Admin@123456'),
            'role' => User::ROLE_ADMIN,
        ]);
    }

    public function test_guest_cannot_create_order(): void
    {
        $this->postJson('/api/orders', [])->assertUnauthorized();
    }

    public function test_customer_can_create_order_from_quote_and_backend_recalculates_fee(): void
    {
        $over50 = VehicleType::query()->where('code', 'MOTO_OVER_50CC')->firstOrFail();

        $quoteRes = $this->postJson('/api/quotes', [
            'vehicle_type_id' => $over50->id,
            'years' => 2,
            'start_date' => now()->addDay()->toDateString(),
        ])->assertCreated();

        $quoteCode = $quoteRes->json('quote.quote_code');

        // Thu doi don gia trong DB sau khi bao gia -> khi tao don backend phai tinh lai theo gia DB hien tai!
        $over50->update(['annual_price' => 65000]);

        $token = $this->customerA->createToken('test')->plainTextToken;

        $orderRes = $this->withToken($token)->postJson('/api/orders', [
            'quote_code' => $quoteCode,
            'owner_name' => 'Lê Minh Khoa',
            'owner_phone' => '0912 345 678',
            'owner_email' => 'KHOA@example.com',
            'owner_address' => '12 Nguyễn Trãi, Phường Bến Thành, TP. HCM',
            'license_plate' => '59x1-234.56',
            'agreed_terms' => true,
            // Co tinh gia mao gia tien tu trinh duyet -> phai bi bo qua
            'base_fee' => 1000,
            'total_amount' => 1000,
        ]);

        // 65.000 * 2 = 130.000; VAT 10% = 13.000; Tong = 143.000
        $orderRes->assertCreated()
            ->assertJsonPath('order.status', Order::STATUS_PENDING)
            ->assertJsonPath('order.unit_price', 65000)
            ->assertJsonPath('order.base_fee', 130000)
            ->assertJsonPath('order.vat_amount', 13000)
            ->assertJsonPath('order.total_amount', 143000)
            ->assertJsonPath('order.license_plate', '59X1-234.56')
            ->assertJsonPath('order.owner_phone', '0912345678')
            ->assertJsonPath('order.owner_email', 'khoa@example.com')
            ->assertJsonPath('order.is_payable', true);

        $orderCode = $orderRes->json('order.order_code');
        $this->assertStringStartsWith('DH-', $orderCode);
        $this->assertNotNull($orderRes->json('order.agreed_terms_at'));
        $this->assertGreaterThan(1700, $orderRes->json('order.remaining_seconds'));

        $this->assertDatabaseHas('orders', [
            'order_code' => $orderCode,
            'user_id' => $this->customerA->id,
            'total_amount' => 143000,
            'status' => Order::STATUS_PENDING,
        ]);

        // Dia chi va SDT duoc tu dong luu vao ho so nguoi dung
        $this->assertSame('12 Nguyễn Trãi, Phường Bến Thành, TP. HCM', $this->customerA->fresh()->address);
        $this->assertSame('0912345678', $this->customerA->fresh()->phone);
    }

    public function test_order_allows_chassis_and_engine_numbers_when_vehicle_has_no_plate(): void
    {
        $over50 = VehicleType::query()->where('code', 'MOTO_OVER_50CC')->firstOrFail();
        $token = $this->customerA->createToken('test')->plainTextToken;

        $res = $this->withToken($token)->postJson('/api/orders', [
            'vehicle_type_id' => $over50->id,
            'years' => 1,
            'start_date' => now()->toDateString(),
            'owner_name' => 'Lê Minh Khoa',
            'owner_phone' => '0912345678',
            'owner_email' => 'khoa@example.com',
            'owner_address' => '12 Nguyễn Trãi, TP. HCM',
            'license_plate' => '',
            'chassis_number' => 'rlhjf123456789',
            'engine_number' => 'jf12e-987654',
            'agreed_terms' => true,
        ]);

        $res->assertCreated()
            ->assertJsonPath('order.license_plate', 'CHƯA CẤP')
            ->assertJsonPath('order.chassis_number', 'RLHJF123456789')
            ->assertJsonPath('order.engine_number', 'JF12E-987654');
    }

    public function test_order_validation_rejects_bad_inputs_and_missing_terms_agreement(): void
    {
        $over50 = VehicleType::query()->where('code', 'MOTO_OVER_50CC')->firstOrFail();
        $token = $this->customerA->createToken('test')->plainTextToken;

        $this->withToken($token)->postJson('/api/orders', [
            'vehicle_type_id' => $over50->id,
            'years' => 1,
            'start_date' => now()->subDay()->toDateString(),
            'owner_name' => 'A',
            'owner_phone' => '01234',
            'owner_email' => 'khong-hop-le',
            'owner_address' => '12',
            'license_plate' => 'BIENSO-SAI',
            'agreed_terms' => false,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors([
                'start_date',
                'owner_name',
                'owner_phone',
                'owner_email',
                'owner_address',
                'license_plate',
                'agreed_terms',
            ]);
    }

    public function test_order_rejects_expired_quote(): void
    {
        $over50 = VehicleType::query()->where('code', 'MOTO_OVER_50CC')->firstOrFail();
        $expiredQuote = Quote::query()->create([
            'quote_code' => 'BG-EXP-0001',
            'vehicle_type_id' => $over50->id,
            'years' => 1,
            'start_date' => now()->toDateString(),
            'end_date' => now()->addYear()->subDay()->toDateString(),
            'unit_price' => 60000,
            'base_fee' => 60000,
            'vat_rate' => 10,
            'vat_amount' => 6000,
            'total_amount' => 66000,
            'expires_at' => now()->subMinutes(5),
        ]);

        $token = $this->customerA->createToken('test')->plainTextToken;

        $this->withToken($token)->postJson('/api/orders', [
            'quote_code' => $expiredQuote->quote_code,
            'owner_name' => 'Lê Minh Khoa',
            'owner_phone' => '0912345678',
            'owner_email' => 'khoa@example.com',
            'owner_address' => '12 Nguyễn Trãi, TP. HCM',
            'license_plate' => '59X1-234.56',
            'agreed_terms' => true,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['quote_code']);
    }

    public function test_order_ownership_and_30_minute_expiry_command(): void
    {
        $over50 = VehicleType::query()->where('code', 'MOTO_OVER_50CC')->firstOrFail();
        $tokenA = $this->customerA->createToken('a')->plainTextToken;
        $tokenB = $this->customerB->createToken('b')->plainTextToken;
        $tokenAdmin = $this->admin->createToken('admin')->plainTextToken;

        $orderRes = $this->withToken($tokenA)->postJson('/api/orders', [
            'vehicle_type_id' => $over50->id,
            'years' => 1,
            'start_date' => now()->toDateString(),
            'owner_name' => 'Lê Minh Khoa',
            'owner_phone' => '0912345678',
            'owner_email' => 'khoa@example.com',
            'owner_address' => '12 Nguyễn Trãi, TP. HCM',
            'license_plate' => '59X1-234.56',
            'agreed_terms' => true,
        ])->assertCreated();

        $orderCode = $orderRes->json('order.order_code');

        // Chinh chu xem duoc
        $this->withToken($tokenA)->getJson("/api/orders/{$orderCode}")->assertOk();

        // Khach khac bi chan 403
        $this->app['auth']->forgetGuards();
        $this->withToken($tokenB)->getJson("/api/orders/{$orderCode}")->assertForbidden();

        // Admin xem duoc
        $this->app['auth']->forgetGuards();
        $this->withToken($tokenAdmin)->getJson("/api/orders/{$orderCode}")->assertOk();

        // Tao 3 don de test lenh het han sau 30 phut
        $expiredPending = Order::query()->where('order_code', $orderCode)->firstOrFail();
        $expiredPending->update(['expires_at' => now()->subMinute()]);

        $activePending = Order::query()->create([
            'order_code' => 'DH-ACTIVE-0001',
            'user_id' => $this->customerA->id,
            'vehicle_type_id' => $over50->id,
            'vehicle_type_name' => $over50->name,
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
            'expires_at' => now()->addMinutes(20),
        ]);

        $paidOrder = Order::query()->create([
            'order_code' => 'DH-PAID-0001',
            'user_id' => $this->customerA->id,
            'vehicle_type_id' => $over50->id,
            'vehicle_type_name' => $over50->name,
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
            'agreed_terms_at' => now()->subHour(),
            'status' => Order::STATUS_PAID,
            'expires_at' => now()->subMinutes(30),
            'paid_at' => now()->subMinutes(45),
        ]);

        $this->artisan('orders:expire-pending')->assertSuccessful();

        $this->assertSame(Order::STATUS_EXPIRED, $expiredPending->fresh()->status);
        $this->assertSame(Order::STATUS_PENDING, $activePending->fresh()->status);
        $this->assertSame(Order::STATUS_PAID, $paidOrder->fresh()->status);
    }
}
