<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CompanySetting;
use Illuminate\Http\JsonResponse;

class ConfigController extends Controller
{
    public function company(): JsonResponse
    {
        $setting = CompanySetting::current();

        return response()->json([
            'company' => [
                'company_name' => $setting->company_name,
                'short_name' => $setting->short_name,
                'logo_path' => $setting->logo_path,
                'tax_code' => $setting->tax_code,
                'address' => $setting->address,
                'hotline' => $setting->hotline,
                'support_email' => $setting->support_email,
                'vat_rate' => (float) $setting->vat_rate,
                'policy_rules_version' => $setting->policy_rules_version,
                'watermark_text' => $setting->watermark_text,
            ],
        ]);
    }
}
