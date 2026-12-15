<?php

namespace App\Services;

use App\Models\CompanySetting;
use App\Models\Quote;
use App\Models\TravelPackage;
use App\Models\VehicleType;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class PricingService
{
    /**
     * Tinh phi bao hiem xe may tu du lieu CSDL (vehicle_types + company_settings.vat_rate).
     * Backend la nguon chan ly duy nhat, khong bao gio tin gia gui tu trinh duyet.
     */
    public function calculate(VehicleType $vehicleType, int $years, Carbon $startDate): array
    {
        $settings = CompanySetting::current();
        $vatRate = (float) $settings->vat_rate;

        $unitPrice = (int) $vehicleType->annual_price;
        $baseFee = $unitPrice * $years;
        $vatAmount = (int) round($baseFee * ($vatRate / 100));
        $totalAmount = $baseFee + $vatAmount;

        $start = $startDate->copy()->startOfDay();
        $end = $start->copy()->addYears($years)->subDay();

        return [
            'vehicle_type_id' => $vehicleType->id,
            'vehicle_type_code' => $vehicleType->code,
            'vehicle_type_name' => $vehicleType->name,
            'years' => $years,
            'start_date' => $start,
            'end_date' => $end,
            'unit_price' => $unitPrice,
            'base_fee' => $baseFee,
            'vat_rate' => $vatRate,
            'vat_amount' => $vatAmount,
            'total_amount' => $totalAmount,
        ];
    }

    /**
     * Tinh phi va luu bao gia co ma duy nhat vao bang quotes (giu gia 24 gio).
     */
    public function createQuote(VehicleType $vehicleType, int $years, Carbon $startDate): Quote
    {
        $calc = $this->calculate($vehicleType, $years, $startDate);

        return Quote::query()->create([
            'quote_code' => $this->generateQuoteCode(),
            'product_type' => Quote::PRODUCT_MOTORBIKE,
            'vehicle_type_id' => $vehicleType->id,
            'years' => $calc['years'],
            'start_date' => $calc['start_date']->toDateString(),
            'end_date' => $calc['end_date']->toDateString(),
            'unit_price' => $calc['unit_price'],
            'base_fee' => $calc['base_fee'],
            'vat_rate' => $calc['vat_rate'],
            'vat_amount' => $calc['vat_amount'],
            'total_amount' => $calc['total_amount'],
            'expires_at' => now()->addHours(24),
        ]);
    }

    /**
     * Tinh phi bao hiem du lich trong nuoc tu bang travel_packages (khong chiu thue GTGT).
     */
    public function calculateTravel(TravelPackage $package, int $tripDays, int $travelersCount, Carbon $startDate): array
    {
        $unitPrice = (int) $package->daily_price;
        $baseFee = $unitPrice * $tripDays * $travelersCount;
        $vatRate = 0.0;
        $vatAmount = 0;
        $totalAmount = $baseFee;

        $start = $startDate->copy()->startOfDay();
        $end = $start->copy()->addDays(max(1, $tripDays) - 1);

        return [
            'product_type' => Quote::PRODUCT_TRAVEL,
            'travel_package_id' => $package->id,
            'travel_package_code' => $package->code,
            'travel_package_name' => $package->name,
            'trip_days' => $tripDays,
            'travelers_count' => $travelersCount,
            'start_date' => $start,
            'end_date' => $end,
            'unit_price' => $unitPrice,
            'base_fee' => $baseFee,
            'vat_rate' => $vatRate,
            'vat_amount' => $vatAmount,
            'total_amount' => $totalAmount,
        ];
    }

    public function createTravelQuote(
        TravelPackage $package,
        int $tripDays,
        int $travelersCount,
        Carbon $startDate,
        ?string $destination = null
    ): Quote {
        $calc = $this->calculateTravel($package, $tripDays, $travelersCount, $startDate);

        return Quote::query()->create([
            'quote_code' => $this->generateQuoteCode('BG-DL-'),
            'product_type' => Quote::PRODUCT_TRAVEL,
            'vehicle_type_id' => null,
            'travel_package_id' => $package->id,
            'years' => null,
            'trip_days' => $calc['trip_days'],
            'travelers_count' => $calc['travelers_count'],
            'destination' => $destination,
            'start_date' => $calc['start_date']->toDateString(),
            'end_date' => $calc['end_date']->toDateString(),
            'unit_price' => $calc['unit_price'],
            'base_fee' => $calc['base_fee'],
            'vat_rate' => $calc['vat_rate'],
            'vat_amount' => $calc['vat_amount'],
            'total_amount' => $calc['total_amount'],
            'expires_at' => now()->addHours(24),
        ]);
    }

    private function generateQuoteCode(?string $customPrefix = null): string
    {
        $prefix = ($customPrefix ?? 'BG-').now()->format('ymd').'-';

        do {
            $code = $prefix.strtoupper(Str::random(4));
        } while (Quote::query()->where('quote_code', $code)->exists());

        return $code;
    }
}
