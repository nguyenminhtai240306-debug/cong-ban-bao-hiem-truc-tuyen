<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IpnLog extends Model
{
    public const PROCESS_PROCESSED = 'processed';
    public const PROCESS_DUPLICATE_IGNORED = 'duplicate_ignored';
    public const PROCESS_INVALID_SIGNATURE = 'invalid_signature';
    public const PROCESS_AMOUNT_MISMATCH = 'amount_mismatch';
    public const PROCESS_ORDER_NOT_FOUND = 'order_not_found';
    public const PROCESS_ORDER_EXPIRED = 'order_expired';
    public const PROCESS_PAYMENT_FAILED = 'payment_failed';

    protected $fillable = [
        'order_id',
        'order_code',
        'driver',
        'gateway_trans_id',
        'amount',
        'result_code',
        'signature_valid',
        'process_status',
        'note',
        'raw_payload',
        'received_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'signature_valid' => 'boolean',
            'raw_payload' => 'array',
            'received_at' => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
