<?php

namespace Database\Seeders;

use App\Models\VehicleType;
use Illuminate\Database\Seeder;

class VehicleTypeSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            [
                'code' => 'MOTO_OVER_50CC',
                'name' => 'Xe mô tô 2 bánh trên 50 cc',
                'note' => 'Phổ biến nhất',
                'annual_price' => 60000,
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'code' => 'MOTO_UNDER_50CC',
                'name' => 'Xe mô tô 2 bánh từ 50 cc trở xuống',
                'note' => 'Xe số, xe ga dung tích nhỏ',
                'annual_price' => 55000,
                'is_active' => true,
                'sort_order' => 2,
            ],
            [
                'code' => 'ELECTRIC_BIKE',
                'name' => 'Xe máy điện',
                'note' => 'Xe gắn máy chạy điện',
                'annual_price' => 55000,
                'is_active' => true,
                'sort_order' => 3,
            ],
            [
                'code' => 'MOTO_3_WHEEL',
                'name' => 'Xe mô tô 3 bánh',
                'note' => 'Xe ba bánh có động cơ',
                'annual_price' => 290000,
                'is_active' => true,
                'sort_order' => 4,
            ],
        ];

        foreach ($items as $item) {
            VehicleType::query()->updateOrCreate(
                ['code' => $item['code']],
                $item
            );
        }
    }
}
