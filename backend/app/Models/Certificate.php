<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

class Certificate extends Model
{
    protected $fillable = [
        'order_id',
        'certificate_number',
        'lookup_token',
        'pdf_path',
        'issued_at',
        'email_sent_at',
        'email_attempts',
    ];

    protected function casts(): array
    {
        return [
            'issued_at' => 'datetime',
            'email_sent_at' => 'datetime',
            'email_attempts' => 'integer',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function validityStatus(?Carbon $at = null): string
    {
        $now = ($at ?? now())->startOfDay();
        $order = $this->order;

        if (! $order) {
            return 'expired';
        }

        if ($now->lt($order->start_date->startOfDay())) {
            return 'pending_effective';
        }

        if ($now->gt($order->end_date->endOfDay())) {
            return 'expired';
        }

        return 'active';
    }
}
