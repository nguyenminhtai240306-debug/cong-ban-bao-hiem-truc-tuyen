<?php

namespace Database\Seeders;

use App\Models\TravelPackage;
use Illuminate\Database\Seeder;

class TravelPackageSeeder extends Seeder
{
    public function run(): void
    {
        $packages = [
            [
                'code' => 'TRAVEL_BASIC',
                'name' => 'Gói Cơ bản',
                'note' => 'Phù hợp chuyến đi ngắn ngày, tiết kiệm chi phí',
                'daily_price' => 10000,
                'accident_limit' => '50.000.000 đ / người',
                'medical_limit' => '20.000.000 đ / người',
                'delay_limit' => '1.000.000 đ / chuyến',
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'code' => 'TRAVEL_PLUS',
                'name' => 'Gói Nâng cao',
                'note' => 'Quyền lợi y tế và tai nạn cao gấp đôi, hỗ trợ hoãn/hủy chuyến',
                'daily_price' => 20000,
                'accident_limit' => '100.000.000 đ / người',
                'medical_limit' => '50.000.000 đ / người',
                'delay_limit' => '5.000.000 đ / chuyến',
                'is_active' => true,
                'sort_order' => 2,
            ],
        ];

        foreach ($packages as $pkg) {
            TravelPackage::query()->updateOrCreate(
                ['code' => $pkg['code']],
                $pkg
            );
        }
    }
}
