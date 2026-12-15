<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Quote\CreateQuoteRequest;
use App\Models\Quote;
use App\Models\TravelPackage;
use App\Models\VehicleType;
use App\Services\PricingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;

class QuoteController extends Controller
{
    public function __construct(private readonly PricingService $pricingService)
    {
    }

    public function store(CreateQuoteRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $startDate = Carbon::parse($validated['start_date']);

        if (($validated['product_type'] ?? Quote::PRODUCT_MOTORBIKE) === Quote::PRODUCT_TRAVEL) {
            $package = TravelPackage::query()
                ->where('is_active', true)
                ->findOrFail($validated['travel_package_id']);

            $quote = $this->pricingService->createTravelQuote(
                $package,
                (int) $validated['trip_days'],
                (int) $validated['travelers_count'],
                $startDate,
                $validated['destination'] ?? null
            );
            $quote->load('travelPackage');

            return response()->json([
                'message' => 'Tính phí bảo hiểm du lịch và tạo báo giá thành công.',
                'quote' => $this->formatQuote($quote),
            ], 201);
        }

        $vehicleType = VehicleType::query()
            ->where('is_active', true)
            ->findOrFail($validated['vehicle_type_id']);

        $quote = $this->pricingService->createQuote(
            $vehicleType,
            (int) $validated['years'],
            $startDate
        );

        $quote->load('vehicleType');

        return response()->json([
            'message' => 'Tính phí và tạo báo giá thành công.',
            'quote' => $this->formatQuote($quote, $validated['license_plate'] ?? null),
        ], 201);
    }

    public function show(string $quoteCode): JsonResponse
    {
        $quote = Quote::query()
            ->with(['vehicleType', 'travelPackage'])
            ->where('quote_code', $quoteCode)
            ->first();

        if (! $quote) {
            return response()->json([
                'message' => 'Không tìm thấy mã báo giá.',
            ], 404);
        }

        if ($quote->isExpired()) {
            return response()->json([
                'message' => 'Mã báo giá đã hết hạn (quá 24 giờ). Vui lòng tính phí lại.',
            ], 410);
        }

        return response()->json([
            'quote' => $this->formatQuote($quote),
        ]);
    }

    private function formatQuote(Quote $quote, ?string $licensePlate = null): array
    {
        return [
            'id' => $quote->id,
            'quote_code' => $quote->quote_code,
            'product_type' => $quote->product_type ?? Quote::PRODUCT_MOTORBIKE,
            'vehicle_type_id' => $quote->vehicle_type_id,
            'vehicle_type_code' => $quote->vehicleType?->code,
            'vehicle_type_name' => $quote->vehicleType?->name,
            'travel_package_id' => $quote->travel_package_id,
            'travel_package_code' => $quote->travelPackage?->code,
            'travel_package_name' => $quote->travelPackage?->name,
            'years' => $quote->years !== null ? (int) $quote->years : null,
            'trip_days' => $quote->trip_days !== null ? (int) $quote->trip_days : null,
            'travelers_count' => $quote->travelers_count !== null ? (int) $quote->travelers_count : null,
            'destination' => $quote->destination,
            'start_date' => $quote->start_date->toDateString(),
            'end_date' => $quote->end_date->toDateString(),
            'start_date_formatted' => $quote->start_date->format('d/m/Y'),
            'end_date_formatted' => $quote->end_date->format('d/m/Y'),
            'unit_price' => (int) $quote->unit_price,
            'base_fee' => (int) $quote->base_fee,
            'vat_rate' => (float) $quote->vat_rate,
            'vat_amount' => (int) $quote->vat_amount,
            'total_amount' => (int) $quote->total_amount,
            'license_plate' => $licensePlate,
            'expires_at' => $quote->expires_at->toIso8601String(),
        ];
    }
}
