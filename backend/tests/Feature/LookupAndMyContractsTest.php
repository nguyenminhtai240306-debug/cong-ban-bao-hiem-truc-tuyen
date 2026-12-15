<?php

namespace Tests\Feature;

use App\Models\Certificate;
use App\Models\Order;
use App\Models\TravelPackage;
use App\Models\User;
use App\Models\VehicleType;
use Database\Seeders\CompanySettingSeeder;
use Database\Seeders\TravelPackageSeeder;
use Database\Seeders\VehicleTypeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Tests\TestCase;

class LookupAndMyContractsTest extends TestCase
{
    use RefreshDatabase;

    private User $customerA;
    private User $customerB;
    private VehicleType $vehicleType;
    private TravelPackage $travelPackage;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([
            CompanySettingSeeder::class,
            VehicleTypeSeeder::class,
            TravelPackageSeeder::class,
        ]);

        $this->vehicleType = VehicleType::query()->where('code', 'MOTO_OVER_50CC')->firstOrFail();
        $this->travelPackage = TravelPackage::query()->where('code', 'TRAVEL_PLUS')->firstOrFail();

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
            'phone_verified_at' => now(),
            'password' => Hash::make('Customer@123456'),
            'role' => User::ROLE_CUSTOMER,
        ]);
    }

    private function createPaidOrderWithCert(User $user, array $orderOverrides = [], array $certOverrides = []): Certificate
    {
        $isTravel = ($orderOverrides['product_type'] ?? Order::PRODUCT_MOTORBIKE) === Order::PRODUCT_TRAVEL;

        $order = Order::query()->create(array_merge([
            'order_code' => 'DH-TEST-'.strtoupper(bin2hex(random_bytes(3))),
            'user_id' => $user->id,
            'product_type' => Order::PRODUCT_MOTORBIKE,
            'vehicle_type_id' => $isTravel ? null : $this->vehicleType->id,
            'travel_package_id' => $isTravel ? $this->travelPackage->id : null,
            'vehicle_type_name' => $isTravel ? null : $this->vehicleType->name,
            'travel_package_name' => $isTravel ? $this->travelPackage->name : null,
            'years' => $isTravel ? null : 1,
            'trip_days' => $isTravel ? 4 : null,
            'travelers_count' => $isTravel ? 2 : null,
            'destination' => $isTravel ? 'Đà Lạt' : null,
            'start_date' => now()->subDays(5)->toDateString(),
            'end_date' => now()->addDays(360)->toDateString(),
            'unit_price' => $isTravel ? 20000 : 60000,
            'base_fee' => $isTravel ? 160000 : 60000,
            'vat_rate' => $isTravel ? 0 : 10,
            'vat_amount' => $isTravel ? 0 : 6000,
            'total_amount' => $isTravel ? 160000 : 66000,
            'owner_name' => $user->name,
            'owner_phone' => $user->phone,
            'owner_email' => $user->email,
            'owner_address' => '12 Nguyễn Trãi, TP. HCM',
            'license_plate' => $isTravel ? null : '59X1-234.56',
            'policy_rules_version' => $isTravel ? 'QT-DL-2027.1' : 'QT-XM-2027.1',
            'agreed_terms_at' => now()->subDays(5),
            'status' => Order::STATUS_PAID,
            'expires_at' => now()->subDays(5)->addMinutes(30),
            'paid_at' => now()->subDays(5),
        ], $orderOverrides));

        return Certificate::query()->create(array_merge([
            'order_id' => $order->id,
            'certificate_number' => ($isTravel ? 'ABC-DL-26-' : 'ABC-XM-26-').str_pad((string) random_int(1, 999999), 6, '0', STR_PAD_LEFT),
            'lookup_token' => bin2hex(random_bytes(32)),
            'issued_at' => now()->subDays(5),
        ], $certOverrides));
    }

    public function test_public_lookup_by_code_token_and_plate_masks_pii(): void
    {
        $cert = $this->createPaidOrderWithCert($this->customerA, [
            'license_plate' => '59X1-234.56',
        ], [
            'certificate_number' => 'ABC-XM-26-000777',
        ]);

        // Tra cuu theo so GCN
        $resCode = $this->getJson('/api/certificates/lookup?code=ABC-XM-26-000777');
        $resCode->assertOk()
            ->assertJsonPath('certificate.certificate_number', 'ABC-XM-26-000777')
            ->assertJsonPath('certificate.validity_status', 'active')
            ->assertJsonPath('certificate.validity_label', 'Còn hiệu lực')
            ->assertJsonPath('certificate.owner_name_masked', 'Lê M*** K***')
            ->assertJsonPath('certificate.owner_phone_masked', '09** *** *78')
            ->assertJsonPath('certificate.license_plate_masked', '59X1-***.56');

        // Khong duoc lo PII goc (email, dia chi, SDT day du, ten day du)
        $rawBody = $resCode->getContent();
        $this->assertStringNotContainsString('khoa@example.com', $rawBody);
        $this->assertStringNotContainsString('12 Nguyễn Trãi', $rawBody);
        $this->assertStringNotContainsString('0912345678', $rawBody);
        $this->assertStringNotContainsString('Lê Minh Khoa', $rawBody);

        // Tra cuu theo QR lookup_token
        $this->getJson('/api/certificates/lookup?token='.$cert->lookup_token)
            ->assertOk()
            ->assertJsonPath('certificate.certificate_number', 'ABC-XM-26-000777');

        // Tra cuu theo bien so xe (khong can dau gach/cham van tim thay)
        $this->getJson('/api/certificates/lookup?plate=59x123456')
            ->assertOk()
            ->assertJsonPath('certificate.certificate_number', 'ABC-XM-26-000777');

        // Khong ton tai -> 404; khong nhap gi -> 422
        $this->getJson('/api/certificates/lookup?code=KHONG-TON-TAI')->assertNotFound();
        $this->getJson('/api/certificates/lookup')->assertUnprocessable();
    }

    public function test_public_lookup_supports_travel_certificate_and_enforces_rate_limit(): void
    {
        $travelCert = $this->createPaidOrderWithCert($this->customerA, [
            'product_type' => Order::PRODUCT_TRAVEL,
            'destination' => 'Phú Quốc',
            'travelers_count' => 3,
            'trip_days' => 5,
        ], [
            'certificate_number' => 'ABC-DL-26-000888',
        ]);

        // Test rieng voi 1 IP de kiem tra throttle:10,60
        $ip = '203.113.10.55';
        for ($i = 1; $i <= 10; $i++) {
            $res = $this->withServerVariables(['REMOTE_ADDR' => $ip])
                ->getJson('/api/certificates/lookup?token='.$travelCert->lookup_token);
            $res->assertOk()
                ->assertJsonPath('certificate.product_type', Order::PRODUCT_TRAVEL)
                ->assertJsonPath('certificate.destination', 'Phú Quốc')
                ->assertJsonPath('certificate.owner_name_masked', 'Lê M*** K***');
        }

        // Lan thu 11 trong cung 1 gio -> bi chan 429 Too Many Requests
        $this->withServerVariables(['REMOTE_ADDR' => $ip])
            ->getJson('/api/certificates/lookup?token='.$travelCert->lookup_token)
            ->assertStatus(429);
    }

    public function test_my_contracts_returns_only_own_paid_certificates_with_validity_filters(): void
    {
        $this->getJson('/api/my/contracts')->assertUnauthorized();

        // 1. Hop dong con hieu luc & sap het han (con 7 ngay) cua customerA
        $expiringCert = $this->createPaidOrderWithCert($this->customerA, [
            'start_date' => now()->subDays(358)->toDateString(),
            'end_date' => now()->addDays(7)->toDateString(),
        ]);

        // 2. Hop dong cho hieu luc cua customerA (Du lich)
        $upcomingCert = $this->createPaidOrderWithCert($this->customerA, [
            'product_type' => Order::PRODUCT_TRAVEL,
            'start_date' => now()->addDays(10)->toDateString(),
            'end_date' => now()->addDays(13)->toDateString(),
        ]);

        // 3. Hop dong het han cua customerA
        $expiredCert = $this->createPaidOrderWithCert($this->customerA, [
            'start_date' => now()->subDays(400)->toDateString(),
            'end_date' => now()->subDays(35)->toDateString(),
        ]);

        // 4. Don pending cua customerA -> KHONG duoc xuat hien trong Hop dong cua toi
        Order::query()->create([
            'order_code' => 'DH-PENDING-ONLY',
            'user_id' => $this->customerA->id,
            'product_type' => Order::PRODUCT_MOTORBIKE,
            'vehicle_type_id' => $this->vehicleType->id,
            'vehicle_type_name' => $this->vehicleType->name,
            'years' => 1,
            'start_date' => now()->toDateString(),
            'end_date' => now()->addYear()->subDay()->toDateString(),
            'unit_price' => 60000,
            'base_fee' => 60000,
            'vat_rate' => 10,
            'vat_amount' => 6000,
            'total_amount' => 66000,
            'owner_name' => $this->customerA->name,
            'owner_phone' => $this->customerA->phone,
            'owner_email' => $this->customerA->email,
            'owner_address' => 'TP. HCM',
            'license_plate' => '59X1-999.99',
            'policy_rules_version' => 'QT-XM-2027.1',
            'agreed_terms_at' => now(),
            'status' => Order::STATUS_PENDING,
            'expires_at' => now()->addMinutes(30),
        ]);

        // 5. Hop dong cua customerB -> KHONG duoc lo sang customerA
        $this->createPaidOrderWithCert($this->customerB);

        $tokenA = $this->customerA->createToken('a')->plainTextToken;

        $allRes = $this->withToken($tokenA)->getJson('/api/my/contracts');
        $allRes->assertOk()
            ->assertJsonPath('counts.all', 3)
            ->assertJsonPath('counts.active', 1)
            ->assertJsonPath('counts.upcoming', 1)
            ->assertJsonPath('counts.expired', 1)
            ->assertJsonPath('expiring_soon.certificate_number', $expiringCert->certificate_number)
            ->assertJsonCount(3, 'contracts');

        // Loc theo upcoming -> chi tra ve hop dong cho hieu luc
        $this->withToken($tokenA)->getJson('/api/my/contracts?validity=upcoming')
            ->assertOk()
            ->assertJsonCount(1, 'contracts')
            ->assertJsonPath('contracts.0.certificate_number', $upcomingCert->certificate_number);

        // Loc theo expired -> chi tra ve hop dong het han
        $this->withToken($tokenA)->getJson('/api/my/contracts?validity=expired')
            ->assertOk()
            ->assertJsonCount(1, 'contracts')
            ->assertJsonPath('contracts.0.certificate_number', $expiredCert->certificate_number);
    }
}
