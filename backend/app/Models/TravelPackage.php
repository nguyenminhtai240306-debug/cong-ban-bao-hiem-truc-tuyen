<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class TravelPackage extends Model
{
    protected $fillable = [
        'code',
        'name',
        'note',
        'daily_price',
        'accident_limit',
        'medical_limit',
        'delay_limit',
        'is_active',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'daily_price' => 'integer',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true)->orderBy('sort_order')->orderBy('id');
    }
}
