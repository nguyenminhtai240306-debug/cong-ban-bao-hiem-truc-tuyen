<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Quote extends Model
{
    protected $fillable = [
        'quote_code',
        'vehicle_type_id',
        'years',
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

    public function isExpired(): bool
    {
        return $this->expires_at->isPast();
    }

    public function vehicleType(): BelongsTo
    {
        return $this->belongsTo(VehicleType::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
