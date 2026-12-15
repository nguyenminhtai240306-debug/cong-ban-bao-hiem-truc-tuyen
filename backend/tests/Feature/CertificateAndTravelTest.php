<?php

namespace Tests\Feature;

use App\Jobs\IssueCertificateJob;
use App\Jobs\SendCertificateEmailJob;
use App\Mail\CertificateIssuedMail;
use App\Models\Certificate;
use App\Models\Order;
use App\Models\TravelPackage;
use App\Models\User;
use App\Services\CertificateService;
use App\Services\Payment\FakePaymentDriver;
use Database\Seeders\CompanySettingSeeder;
use Database\Seeders\TravelPackageSeeder;
use Database\Seeders\VehicleTypeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class CertificateAndTravelTest extends TestCase
{
    use RefreshDatabase;

    private User $customer;
    private User $otherCustomer;
    private User $admin;

    /** @var array<int, string> */
    private array $createdPdfPaths = [];

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([
            CompanySettingSeeder::class,
            VehicleTypeSeeder::class,
            TravelPackageSeeder::class,
        ]);

        config()->set('payment.driver', 'fake');
        config()->set('payment.fake.secret_key', 'test-fake-secret');

        $this->customer = User::query()->create([
            'name' => 'Lê Minh Khoa',
            'email' => 'khoa@example.com',
            'phone' => '0912345678',
            'phone_verified_at' => now(),
            'address' => '12 Nguyễn Trãi, Quận 1, TP. HCM',
            'password' => Hash::make('Customer@123456'),
            'role' => User::ROLE_CUSTOMER,
        ]);

        $this->otherCustomer = User::query()->create([
            'name' => 'Võ Thành Long',
            'email' => 'long@example.com',
            'phone' => '0976123830',
            'phone_verified_at' => now(),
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

    protected function tearDown(): void
    {
        foreach ($this->createdPdfPaths as $path) {
            if (File::exists($path)) {
                File::delete($path);
            }
        }
        parent::tearDown();
    }

    public function test_guest_can_fetch_travel_product_and_rules_pdf(): void
    {
        $this->getJson('/api/products/travel')
            ->assertOk()
            ->assertJsonPath('product.code', 'DL-TN')
            ->assertJsonPath('product.vat_rate', 0)
            ->assertJsonCount(2, 'travel_packages');

        $pdfRes = $this->get('/api/products/travel/rules-pdf');
        $pdfRes->assertOk()
            ->assertHeader('Content-Type', 'application/pdf');
    }

    public function test_travel_quote_calculates_from_database_with_zero_vat_and_validates_limits(): void
    {
        $plus = TravelPackage::query()->where('code', 'TRAVEL_PLUS')->firstOrFail();

        $res = $this->postJson('/api/quotes', [
            'product_type' => 'travel',
            'travel_package_id' => $plus->id,
            'trip_days' => 4,
            'travelers_count' => 3,
            'start_date' => now()->addDay()->toDateString(),
            'destination' => 'Đà Lạt',
        ]);

        // 20.000 * 4 * 3 = 240.000, VAT = 0
        $res->assertCreated()
            ->assertJsonPath('quote.product_type', 'travel')
            ->assertJsonPath('quote.unit_price', 20000)
            ->assertJsonPath('quote.base_fee', 240000)
            ->assertJsonPath('quote.vat_rate', 0)
            ->assertJsonPath('quote.vat_amount', 0)
            ->assertJsonPath('quote.total_amount', 240000)
            ->assertJsonPath('quote.destination', 'Đà Lạt');

        $this->assertStringStartsWith('BG-DL-', $res->json('quote.quote_code'));

        // Vuot qua gioi han 10 nguoi hoac 30 ngay -> 422
        $this->postJson('/api/quotes', [
            'product_type' => 'travel',
            'travel_package_id' => $plus->id,
            'trip_days' => 31,
            'travelers_count' => 11,
            'start_date' => now()->addDay()->toDateString(),
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['trip_days', 'travelers_count']);
    }

    public function test_travel_order_ipn_issues_dl_certificate_pdf_with_qr_and_sends_email(): void
    {
        Mail::fake();
        Queue::fake();

        $basic = TravelPackage::query()->where('code', 'TRAVEL_BASIC')->firstOrFail();
        $token = $this->customer->createToken('test')->plainTextToken;

        $quoteRes = $this->postJson('/api/quotes', [
            'product_type' => 'travel',
            'travel_package_id' => $basic->id,
            'trip_days' => 3,
            'travelers_count' => 2,
            'start_date' => now()->addDays(2)->toDateString(),
            'destination' => 'Phú Quốc',
        ])->assertCreated();

        $orderRes = $this->withToken($token)->postJson('/api/orders', [
            'quote_code' => $quoteRes->json('quote.quote_code'),
            'destination' => 'Phú Quốc',
            'travelers' => [
                ['name' => 'Lê Minh Khoa', 'id_number' => '079095001234', 'dob' => '1995-05-12'],
                ['name' => 'Trần Thảo Vy', 'id_number' => '079197005678', 'dob' => '1997-08-20'],
            ],
            'owner_name' => 'Lê Minh Khoa',
            'owner_phone' => '0912345678',
            'owner_email' => 'khoa@example.com',
            'owner_address' => '12 Nguyễn Trãi, Quận 1, TP. HCM',
            'agreed_terms' => true,
            'total_amount' => 1000, // Gia mao phai bi bo qua
        ]);

        // 10.000 * 3 * 2 = 60.000
        $orderRes->assertCreated()
            ->assertJsonPath('order.product_type', Order::PRODUCT_TRAVEL)
            ->assertJsonPath('order.total_amount', 60000)
            ->assertJsonPath('order.destination', 'Phú Quốc')
            ->assertJsonCount(2, 'order.travelers');

        $orderCode = $orderRes->json('order.order_code');

        // Gia lap IPN thanh toan hop le -> cap ma GCN ABC-DL-... va day IssueCertificateJob vao queue
        $driver = app(FakePaymentDriver::class);
        $ipn = [
            'orderCode' => $orderCode,
            'requestId' => 'REQ-TRAVEL-01',
            'transId' => 'FAKE-DL-01',
            'amount' => 60000,
            'resultCode' => 0,
            'message' => 'Success',
        ];
        $ipn['signature'] = $driver->signIpnPayload($ipn);

        $ipnRes = $this->postJson('/api/payments/fake/ipn', $ipn)->assertOk();
        $certNumber = $ipnRes->json('certificate_number');
        $this->assertStringStartsWith('ABC-DL-', $certNumber);

        $certificate = Certificate::query()->where('certificate_number', $certNumber)->firstOrFail();
        Queue::assertPushed(IssueCertificateJob::class, fn ($job) => $job->certificateId === $certificate->id);

        // Chay truc tiep IssueCertificateJob -> tao file PDF that + day SendCertificateEmailJob
        $service = app(CertificateService::class);
        (new IssueCertificateJob($certificate->id))->handle($service);

        $certificate->refresh();
        $this->assertNotNull($certificate->pdf_path);
        $absPath = $service->absolutePathFor($certificate);
        $this->createdPdfPaths[] = $absPath;
        $this->assertFileExists($absPath);
        $this->assertStringStartsWith('%PDF-', File::get($absPath));

        Queue::assertPushed(SendCertificateEmailJob::class, fn ($job) => $job->certificateId === $certificate->id);

        // Chay truc tiep SendCertificateEmailJob -> gui email dinh kem PDF va cap nhat email_sent_at
        (new SendCertificateEmailJob($certificate->id))->handle($service);

        $certificate->refresh();
        $this->assertNotNull($certificate->email_sent_at);
        $this->assertSame(1, $certificate->email_attempts);

        Mail::assertSent(CertificateIssuedMail::class, function (CertificateIssuedMail $mail) use ($certNumber) {
            return $mail->hasTo('khoa@example.com')
                && $mail->certificate->certificate_number === $certNumber
                && count($mail->attachments()) === 1;
        });

        // GET /api/orders/{code} tra ve ma QR data URI & link tra cuu
        $showRes = $this->withToken($token)->getJson("/api/orders/{$orderCode}")->assertOk();
        $this->assertStringStartsWith('data:image/svg+xml;base64,', (string) $showRes->json('order.certificate_qr_svg_data_uri'));
        $this->assertStringContainsString('/TraCuu?token=', (string) $showRes->json('order.certificate_lookup_url'));

        // Chinh chu tai duoc PDF & gui lai email
        $this->withToken($token)
            ->get("/api/certificates/{$certNumber}/download")
            ->assertOk()
            ->assertHeader('Content-Type', 'application/pdf');

        $this->withToken($token)
            ->postJson("/api/certificates/{$certNumber}/resend-email")
            ->assertOk();

        // Khach hang khac bi chan 403
        $otherToken = $this->otherCustomer->createToken('other')->plainTextToken;
        $this->app['auth']->forgetGuards();
        $this->withToken($otherToken)->get("/api/certificates/{$certNumber}/download")->assertForbidden();
        $this->withToken($otherToken)->postJson("/api/certificates/{$certNumber}/resend-email")->assertForbidden();

        // Admin tai duoc PDF
        $adminToken = $this->admin->createToken('admin')->plainTextToken;
        $this->app['auth']->forgetGuards();
        $this->withToken($adminToken)->get("/api/certificates/{$certNumber}/download")->assertOk();
    }
}
