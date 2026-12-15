<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Quote extends Model
{
    public const PRODUCT_MOTORBIKE = 'motorbike';
    public const PRODUCT_TRAVEL = 'travel';

    protected $fillable = [
        'quote_code',
        'product_type',
        'vehicle_type_id',
        'travel_package_id',
        'years',
        'trip_days',
        'travelers_count',
        'destination',
        'start_date',
        'end_date',
        'unit_price',
        'base_fee',
        'vat_rate',
        'vat_amount',
        'total_amount',
        'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'years' => 'integer',
            'trip_days' => 'integer',
            'travelers_count' => 'integer',
            'start_date' => 'date',
            'end_date' => 'date',
            'unit_price' => 'integer',
            'base_fee' => 'integer',
            'vat_rate' => 'float',
            'vat_amount' => 'integer',
            'total_amount' => 'integer',
            'expires_at' => 'datetime',
        ];
    }

    public function isTravel(): bool
    {
        return $this->product_type === self::PRODUCT_TRAVEL;
    }

    public function isExpired(): bool
    {
        return $this->expires_at->isPast();
    }

    public function vehicleType(): BelongsTo
    {
        return $this->belongsTo(VehicleType::class);
    }

    public function travelPackage(): BelongsTo
    {
        return $this->belongsTo(TravelPackage::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
