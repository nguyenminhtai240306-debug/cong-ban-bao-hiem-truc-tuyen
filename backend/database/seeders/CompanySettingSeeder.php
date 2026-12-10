<?php

namespace Database\Seeders;

use App\Models\CompanySetting;
use Illuminate\Database\Seeder;

class CompanySettingSeeder extends Seeder
{
    public function run(): void
    {
        CompanySetting::query()->updateOrCreate(
            ['id' => 1],
            [
                'company_name' => 'Công ty bảo hiểm ABC',
                'short_name' => 'BẢO HIỂM ABC',
                'logo_path' => null,
                'tax_code' => '0300000000',
                'address' => 'Số 10 Đường Mẫu, Quận 1, TP. Hồ Chí Minh',
                'hotline' => '1900 xxxx',
                'support_email' => 'hotro@baohiem-abc.local',
                'vat_rate' => 10.00,
                'policy_rules_version' => 'QT-XM-2027.1',
                'policy_rules_pdf_path' => null,
                'watermark_text' => 'BẢN THỬ NGHIỆM – KHÔNG CÓ GIÁ TRỊ',
            ]
        );
    }
}
