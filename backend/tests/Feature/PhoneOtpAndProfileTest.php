<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\PhoneOtp;
use App\Models\User;
use App\Models\VehicleType;
use Database\Seeders\CompanySettingSeeder;
use Database\Seeders\VehicleTypeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class PhoneOtpAndProfileTest extends TestCase
{
    use RefreshDatabase;

    private User $customer;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([
            CompanySettingSeeder::class,
            VehicleTypeSeeder::class,
        ]);

        config()->set('otp.driver', 'fake');
        config()->set('otp.ttl_minutes', 5);
        config()->set('otp.max_attempts', 5);
        config()->set('otp.resend_cooldown_seconds', 30);

        $this->customer = User::query()->create([
            'name' => 'Nguyễn Văn Bình',
            'email' => 'binh@example.com',
            'phone' => '0987654321',
            'address' => null,
            'phone_verified_at' => null,
            'password' => Hash::make('Customer@123456'),
            'role' => User::ROLE_CUSTOMER,
        ]);
    }

    public function test_send_otp_rejects_invalid_vietnam_carrier_prefix(): void
    {
        $token = $this->customer->createToken('test')->plainTextToken;

        $this->withToken($token)->postJson('/api/auth/phone/send-otp', [
            'phone' => '0301234567',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['phone']);

        $this->withToken($token)->postJson('/api/auth/phone/send-otp', [
            'phone' => '0123456789',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['phone']);
    }

    public function test_send_otp_succeeds_stores_hashed_code_and_enforces_cooldown(): void
    {
        $token = $this->customer->createToken('test')->plainTextToken;

        $res = $this->withToken($token)->postJson('/api/auth/phone/send-otp', [
            'phone' => '+84 987 654 321',
        ]);

        $res->assertOk()
            ->assertJsonPath('phone', '0987654321')
            ->assertJsonPath('channel', 'mailpit_and_sandbox');

        $debugOtp = $res->json('debug_otp');
        $this->assertMatchesRegularExpression('/^\d{6}$/', (string) $debugOtp);

        $otpRecord = PhoneOtp::query()->where('user_id', $this->customer->id)->firstOrFail();
        $this->assertNotSame($debugOtp, $otpRecord->code_hash);
        $this->assertTrue(Hash::check($debugOtp, $otpRecord->code_hash));

        // Gui lai ngay lap tuc -> bi chan cooldown 429
        $this->withToken($token)->postJson('/api/auth/phone/send-otp', [
            'phone' => '0987654321',
        ])->assertStatus(429);
    }

    public function test_verify_otp_handles_wrong_attempts_lockout_and_expiry(): void
    {
        $token = $this->customer->createToken('test')->plainTextToken;

        $sendRes = $this->withToken($token)->postJson('/api/auth/phone/send-otp', [
            'phone' => '0987654321',
        ])->assertOk();

        $correctCode = (string) $sendRes->json('debug_otp');
        $wrongCode = $correctCode === '000000' ? '111111' : '000000';

        // Nhap sai 5 lan -> khoa OTP
        for ($i = 1; $i <= 5; $i++) {
            $this->withToken($token)->postJson('/api/auth/phone/verify-otp', [
                'phone' => '0987654321',
                'code' => $wrongCode,
            ])->assertUnprocessable()
                ->assertJsonValidationErrors(['code']);
        }

        // Lan thu 6 du nhap dung cung bi tu choi vi qua 5 lan
        $this->withToken($token)->postJson('/api/auth/phone/verify-otp', [
            'phone' => '0987654321',
            'code' => $correctCode,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['code']);

        // Test het han OTP
        $otp = PhoneOtp::query()->where('user_id', $this->customer->id)->latest('id')->firstOrFail();
        $otp->update([
            'attempts' => 0,
            'expires_at' => now()->subMinute(),
        ]);

        $this->withToken($token)->postJson('/api/auth/phone/verify-otp', [
            'phone' => '0987654321',
            'code' => $correctCode,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['code']);
    }

    public function test_order_requires_verified_phone_and_auto_saves_phone_and_address(): void
    {
        $vt = VehicleType::query()->where('code', 'MOTO_OVER_50CC')->firstOrFail();
        $token = $this->customer->createToken('test')->plainTextToken;

        $payload = [
            'vehicle_type_id' => $vt->id,
            'years' => 1,
            'start_date' => now()->toDateString(),
            'owner_name' => 'Nguyễn Văn Bình',
            'owner_phone' => '0987654321',
            'owner_email' => 'binh@example.com',
            'owner_address' => '88 Điện Biên Phủ, Quận Bình Thạnh, TP. HCM',
            'license_plate' => '59T1-567.89',
            'agreed_terms' => true,
        ];

        // Chua xac thuc OTP -> bi chan 422
        $this->withToken($token)->postJson('/api/orders', $payload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['owner_phone']);

        // Gui va xac thuc OTP thanh cong
        $sendRes = $this->withToken($token)->postJson('/api/auth/phone/send-otp', [
            'phone' => '0987654321',
        ])->assertOk();

        $this->withToken($token)->postJson('/api/auth/phone/verify-otp', [
            'phone' => '0987654321',
            'code' => $sendRes->json('debug_otp'),
        ])->assertOk()
            ->assertJsonPath('user.phone_verified', true)
            ->assertJsonPath('user.phone', '0987654321');

        // Dat mua thanh cong va tu dong luu dia chi + SDT vao tai khoan
        $this->withToken($token)->postJson('/api/orders', $payload)
            ->assertCreated();

        $freshUser = $this->customer->fresh();
        $this->assertSame('0987654321', $freshUser->phone);
        $this->assertSame('88 Điện Biên Phủ, Quận Bình Thạnh, TP. HCM', $freshUser->address);
        $this->assertNotNull($freshUser->phone_verified_at);

        // Goi /api/auth/me lan sau van nhan duoc SDT da xac thuc + dia chi da luu
        $this->withToken($token)->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.phone', '0987654321')
            ->assertJsonPath('user.phone_verified', true)
            ->assertJsonPath('user.address', '88 Điện Biên Phủ, Quận Bình Thạnh, TP. HCM');
    }

    public function test_profile_update_saves_address_without_clearing_phone_and_resets_verification_on_new_phone(): void
    {
        $this->customer->update(['phone_verified_at' => now()]);
        $token = $this->customer->createToken('test')->plainTextToken;

        // Chi gui address -> khong lam mat name hay phone da xac thuc
        $this->withToken($token)->putJson('/api/my/profile', [
            'address' => '45 Pasteur, Quận 1, TP. HCM',
        ])->assertOk()
            ->assertJsonPath('user.name', 'Nguyễn Văn Bình')
            ->assertJsonPath('user.phone', '0987654321')
            ->assertJsonPath('user.phone_verified', true)
            ->assertJsonPath('user.address', '45 Pasteur, Quận 1, TP. HCM');

        // Doi sang SDT khac chua xac thuc -> phone_verified phai reset ve false
        $this->withToken($token)->putJson('/api/my/profile', [
            'phone' => '0911223344',
        ])->assertOk()
            ->assertJsonPath('user.phone', '0911223344')
            ->assertJsonPath('user.phone_verified', false)
            ->assertJsonPath('user.address', '45 Pasteur, Quận 1, TP. HCM');
    }

    public function test_notification_settings_can_be_fetched_updated_and_validated(): void
    {
        $token = $this->customer->createToken('test')->plainTextToken;

        $this->withToken($token)->getJson('/api/my/notification-settings')
            ->assertOk()
            ->assertJsonPath('notification_settings.email_certificate', true)
            ->assertJsonPath('notification_settings.reminder_days_before', 7)
            ->assertJsonPath('notification_settings.email_promotions', false);

        $this->withToken($token)->putJson('/api/my/notification-settings', [
            'email_expiry_reminder' => true,
            'reminder_days_before' => 15,
            'email_promotions' => true,
        ])->assertOk()
            ->assertJsonPath('notification_settings.reminder_days_before', 15)
            ->assertJsonPath('notification_settings.email_promotions', true);

        // Khong hop le (khong nam trong 7, 15, 30)
        $this->withToken($token)->putJson('/api/my/notification-settings', [
            'reminder_days_before' => 99,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['reminder_days_before']);
    }

    public function test_customer_can_change_password_and_view_only_own_orders(): void
    {
        $token = $this->customer->createToken('test')->plainTextToken;

        // Sai mat khau hien tai -> 422
        $this->withToken($token)->putJson('/api/my/password', [
            'current_password' => 'WrongPassword123',
            'password' => 'NewPass@123456',
            'password_confirmation' => 'NewPass@123456',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['current_password']);

        // Dung mat khau hien tai -> doi thanh cong
        $this->withToken($token)->putJson('/api/my/password', [
            'current_password' => 'Customer@123456',
            'password' => 'NewPass@123456',
            'password_confirmation' => 'NewPass@123456',
        ])->assertOk();

        $this->assertTrue(Hash::check('NewPass@123456', $this->customer->fresh()->password));

        // Tao 1 don pending het han va 1 don cua khach khac -> /api/my/orders chi tra don cua chinh chu va tu chuyen expired
        $vt = VehicleType::query()->where('code', 'MOTO_OVER_50CC')->firstOrFail();
        $otherUser = User::query()->create([
            'name' => 'Người khác',
            'email' => 'other@example.com',
            'password' => Hash::make('Customer@123456'),
            'role' => User::ROLE_CUSTOMER,
        ]);

        Order::query()->create([
            'order_code' => 'DH-MY-EXP-01',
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
            'owner_name' => 'Nguyễn Văn Bình',
            'owner_phone' => '0987654321',
            'owner_email' => 'binh@example.com',
            'owner_address' => 'TP. HCM',
            'license_plate' => '59X1-111.11',
            'policy_rules_version' => 'QT-XM-2027.1',
            'agreed_terms_at' => now()->subHour(),
            'status' => Order::STATUS_PENDING,
            'expires_at' => now()->subMinutes(5),
        ]);

        Order::query()->create([
            'order_code' => 'DH-OTHER-01',
            'user_id' => $otherUser->id,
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
            'owner_name' => 'Người khác',
            'owner_phone' => '0912345678',
            'owner_email' => 'other@example.com',
            'owner_address' => 'Hà Nội',
            'license_plate' => '29A1-222.22',
            'policy_rules_version' => 'QT-XM-2027.1',
            'agreed_terms_at' => now(),
            'status' => Order::STATUS_PAID,
            'expires_at' => now()->addMinutes(30),
            'paid_at' => now(),
        ]);

        $this->withToken($token)->getJson('/api/my/orders')
            ->assertOk()
            ->assertJsonPath('counts.all', 1)
            ->assertJsonPath('counts.expired', 1)
            ->assertJsonPath('orders.0.order_code', 'DH-MY-EXP-01')
            ->assertJsonPath('orders.0.status', Order::STATUS_EXPIRED);
    }
}
