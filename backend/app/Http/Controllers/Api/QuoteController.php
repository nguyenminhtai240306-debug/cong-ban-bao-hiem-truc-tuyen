<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Quote\CreateQuoteRequest;
use App\Models\Quote;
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

        $vehicleType = VehicleType::query()
            ->where('is_active', true)
            ->findOrFail($validated['vehicle_type_id']);

        $startDate = Carbon::parse($validated['start_date']);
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
            ->with('vehicleType')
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
            'vehicle_type_id' => $quote->vehicle_type_id,
            'vehicle_type_code' => $quote->vehicleType?->code,
            'vehicle_type_name' => $quote->vehicleType?->name,
            'years' => (int) $quote->years,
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
