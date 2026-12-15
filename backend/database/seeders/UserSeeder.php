<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Doi email admin cu (neu co) sang admin@bhabc.com
        User::query()
            ->where('email', 'admin@baohiem-abc.local')
            ->update(['email' => 'admin@bhabc.com']);

        $users = [
            [
                'name' => 'Phạm Quốc Anh',
                'email' => 'admin@bhabc.com',
                'phone' => '0900000001',
                'password' => Hash::make('Admin@123456'),
                'role' => User::ROLE_ADMIN,
            ],
            [
                'name' => 'Lê Minh Khoa',
                'email' => 'minhkhoa@example.com',
                'phone' => '0912345678',
                'address' => '12 Nguyễn Trãi, Phường Bến Thành, TP. Hồ Chí Minh',
                'phone_verified_at' => now(),
                'password' => Hash::make('Customer@123456'),
                'role' => User::ROLE_CUSTOMER,
            ],
            [
                'name' => 'Võ Thành Long',
                'email' => 'khachhang2@example.com',
                'phone' => '0976123830',
                'address' => null,
                'phone_verified_at' => null,
                'password' => Hash::make('Customer@123456'),
                'role' => User::ROLE_CUSTOMER,
            ],
        ];

        foreach ($users as $data) {
            User::query()->updateOrCreate(
                ['email' => $data['email']],
                $data
            );
        }
    }
}
