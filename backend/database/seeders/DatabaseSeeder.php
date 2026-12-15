<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            CompanySettingSeeder::class,
            VehicleTypeSeeder::class,
            TravelPackageSeeder::class,
            UserSeeder::class,
            SampleOrderSeeder::class,
        ]);
    }
}
