<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    public const PRODUCT_MOTORBIKE = 'motorbike';
    public const PRODUCT_TRAVEL = 'travel';

    public const STATUS_PENDING = 'pending';
    public const STATUS_PAID = 'paid';
    public const STATUS_FAILED = 'failed';
    public const STATUS_EXPIRED = 'expired';

    protected $fillable = [
        'order_code',
        'user_id',
        'quote_id',
        'product_type',
        'vehicle_type_id',
        'travel_package_id',
        'vehicle_type_name',
        'travel_package_name',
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
        'owner_name',
        'owner_phone',
        'owner_email',
        'owner_address',
        'license_plate',
        'chassis_number',
        'engine_number',
        'travelers',
        'policy_rules_version',
        'agreed_terms_at',
        'status',
        'expires_at',
        'paid_at',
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
            'travelers' => 'array',
            'agreed_terms_at' => 'datetime',
            'expires_at' => 'datetime',
            'paid_at' => 'datetime',
        ];
    }

    public function isTravel(): bool
    {
        return $this->product_type === self::PRODUCT_TRAVEL;
    }

    public function isExpired(): bool
    {
        return $this->status === self::STATUS_EXPIRED
            || ($this->status !== self::STATUS_PAID && $this->expires_at->isPast());
    }

    public function isPayable(): bool
    {
        return in_array($this->status, [self::STATUS_PENDING, self::STATUS_FAILED], true)
            && ! $this->expires_at->isPast();
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function quote(): BelongsTo
    {
        return $this->belongsTo(Quote::class);
    }

    public function vehicleType(): BelongsTo
    {
        return $this->belongsTo(VehicleType::class);
    }

    public function travelPackage(): BelongsTo
    {
        return $this->belongsTo(TravelPackage::class);
    }

    public function paymentTransactions(): HasMany
    {
        return $this->hasMany(PaymentTransaction::class);
    }

    public function ipnLogs(): HasMany
    {
        return $this->hasMany(IpnLog::class);
    }

    public function certificate(): HasOne
    {
        return $this->hasOne(Certificate::class);
    }
}
