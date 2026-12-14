<?php

namespace Tests\Feature;

use App\Models\CompanySetting;
use App\Models\Quote;
use App\Models\VehicleType;
use Database\Seeders\CompanySettingSeeder;
use Database\Seeders\VehicleTypeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PricingAndQuoteTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([
            CompanySettingSeeder::class,
            VehicleTypeSeeder::class,
        ]);
    }

    public function test_guest_can_fetch_company_config_and_motorbike_product(): void
    {
        $this->getJson('/api/config/company')
            ->assertOk()
            ->assertJsonPath('company.company_name', 'Công ty bảo hiểm ABC')
            ->assertJsonPath('company.vat_rate', 10);

        $this->getJson('/api/products/motorbike')
            ->assertOk()
            ->assertJsonPath('product.code', 'TNDS-XM')
            ->assertJsonPath('product.min_annual_total', 60500)
            ->assertJsonCount(4, 'vehicle_types')
            ->assertJsonCount(3, 'product.benefits')
            ->assertJsonCount(4, 'product.faqs');
    }

    public function test_guest_can_download_policy_rules_pdf(): void
    {
        $response = $this->get('/api/products/motorbike/rules-pdf');

        $response->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $response->headers->get('content-type'));
        $this->assertStringStartsWith('%PDF-', $response->getContent());
    }

    public function test_quote_calculates_from_database_and_persists_quote_code(): void
    {
        $over50 = VehicleType::query()->where('code', 'MOTO_OVER_50CC')->firstOrFail();
        $startDate = now()->addDay()->toDateString();
        $expectedEndDate = now()->addDay()->addYears(2)->subDay()->toDateString();

        $response = $this->postJson('/api/quotes', [
            'vehicle_type_id' => $over50->id,
            'years' => 2,
            'start_date' => $startDate,
            'license_plate' => '59X1-234.56',
        ]);

        $response->assertCreated()
            ->assertJsonPath('quote.vehicle_type_id', $over50->id)
            ->assertJsonPath('quote.years', 2)
            ->assertJsonPath('quote.unit_price', 60000)
            ->assertJsonPath('quote.base_fee', 120000)
            ->assertJsonPath('quote.vat_rate', 10)
            ->assertJsonPath('quote.vat_amount', 12000)
            ->assertJsonPath('quote.total_amount', 132000)
            ->assertJsonPath('quote.start_date', $startDate)
            ->assertJsonPath('quote.end_date', $expectedEndDate);

        $quoteCode = $response->json('quote.quote_code');
        $this->assertStringStartsWith('BG-', $quoteCode);
        $this->assertDatabaseHas('quotes', [
            'quote_code' => $quoteCode,
            'total_amount' => 132000,
        ]);

        // Tra lai bao gia theo ma
        $this->getJson("/api/quotes/{$quoteCode}")
            ->assertOk()
            ->assertJsonPath('quote.total_amount', 132000);
    }

    public function test_pricing_reflects_database_changes_without_code_changes(): void
    {
        $electric = VehicleType::query()->where('code', 'ELECTRIC_BIKE')->firstOrFail();
        $electric->update(['annual_price' => 70000]);

        $setting = CompanySetting::current();
        $setting->update(['vat_rate' => 8]);

        $response = $this->postJson('/api/quotes', [
            'vehicle_type_id' => $electric->id,
            'years' => 3,
            'start_date' => now()->format('d/m/Y'), // Ho tro dinh dang dd/mm/yyyy
        ]);

        // 70.000 * 3 = 210.000; VAT 8% = 16.800; Tong = 226.800
        $response->assertCreated()
            ->assertJsonPath('quote.unit_price', 70000)
            ->assertJsonPath('quote.base_fee', 210000)
            ->assertJsonPath('quote.vat_rate', 8)
            ->assertJsonPath('quote.vat_amount', 16800)
            ->assertJsonPath('quote.total_amount', 226800);
    }

    public function test_quote_rejects_past_start_date_and_invalid_inputs(): void
    {
        $over50 = VehicleType::query()->where('code', 'MOTO_OVER_50CC')->firstOrFail();

        $this->postJson('/api/quotes', [
            'vehicle_type_id' => $over50->id,
            'years' => 4,
            'start_date' => now()->subDay()->toDateString(),
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['years', 'start_date']);
    }

    public function test_expired_quote_returns_410_gone(): void
    {
        $over50 = VehicleType::query()->where('code', 'MOTO_OVER_50CC')->firstOrFail();

        $expired = Quote::query()->create([
            'quote_code' => 'BG-EXPIRED-0001',
            'vehicle_type_id' => $over50->id,
            'years' => 1,
            'start_date' => now()->toDateString(),
            'end_date' => now()->addYear()->subDay()->toDateString(),
            'unit_price' => 60000,
            'base_fee' => 60000,
            'vat_rate' => 10,
            'vat_amount' => 6000,
            'total_amount' => 66000,
            'expires_at' => now()->subMinute(),
        ]);

        $this->getJson("/api/quotes/{$expired->quote_code}")
            ->assertStatus(410);
    }
}
