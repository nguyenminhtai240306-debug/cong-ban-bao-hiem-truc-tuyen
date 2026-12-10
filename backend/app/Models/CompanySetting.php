<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CompanySetting extends Model
{
    protected $fillable = [
        'company_name',
        'short_name',
        'logo_path',
        'tax_code',
        'address',
        'hotline',
        'support_email',
        'vat_rate',
        'policy_rules_version',
        'policy_rules_pdf_path',
        'watermark_text',
    ];

    protected function casts(): array
    {
        return [
            'vat_rate' => 'float',
        ];
    }

    public static function current(): self
    {
        return self::query()->firstOrFail();
    }
}
