<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthAndRoleTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_register_and_role_is_forced_to_customer(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Nguyễn Minh Tài',
            'email' => 'Tai.Test@Example.com',
            'phone' => '0912 345 678',
            'password' => 'Secret@123',
            'password_confirmation' => 'Secret@123',
            'role' => 'admin', // Thu truyen len role admin -> phai bi bo qua
        ]);

        $response->assertCreated()
            ->assertJsonStructure(['message', 'token', 'user' => ['id', 'name', 'email', 'phone', 'role']])
            ->assertJsonPath('user.email', 'tai.test@example.com')
            ->assertJsonPath('user.phone', '0912345678')
            ->assertJsonPath('user.role', User::ROLE_CUSTOMER);

        $this->assertDatabaseHas('users', [
            'email' => 'tai.test@example.com',
            'role' => User::ROLE_CUSTOMER,
        ]);
    }

    public function test_register_rejects_duplicate_email_and_invalid_fields(): void
    {
        User::query()->create([
            'name' => 'Khách cũ',
            'email' => 'existing@example.com',
            'password' => Hash::make('Secret@123'),
            'role' => User::ROLE_CUSTOMER,
        ]);

        $response = $this->postJson('/api/auth/register', [
            'name' => 'A',
            'email' => 'existing@example.com',
            'phone' => '12345',
            'password' => '1234',
            'password_confirmation' => '5678',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'email', 'phone', 'password']);
    }

    public function test_user_can_login_fetch_profile_and_logout(): void
    {
        User::query()->create([
            'name' => 'Lê Minh Khoa',
            'email' => 'minhkhoa@example.com',
            'phone' => '0912345678',
            'password' => Hash::make('Customer@123456'),
            'role' => User::ROLE_CUSTOMER,
        ]);

        $login = $this->postJson('/api/auth/login', [
            'email' => 'MINHKHOA@example.com',
            'password' => 'Customer@123456',
        ]);

        $login->assertOk()
            ->assertJsonPath('user.email', 'minhkhoa@example.com')
            ->assertJsonPath('user.role', User::ROLE_CUSTOMER);

        $token = $login->json('token');
        $this->assertNotEmpty($token);

        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.email', 'minhkhoa@example.com');

        $this->withToken($token)
            ->postJson('/api/auth/logout')
            ->assertOk();

        // Reset auth guard cache trong cung test process truoc khi kiem tra token da bi thu hoi
        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertUnauthorized();
    }

    public function test_login_fails_with_wrong_password(): void
    {
        User::query()->create([
            'name' => 'Lê Minh Khoa',
            'email' => 'minhkhoa@example.com',
            'password' => Hash::make('Customer@123456'),
            'role' => User::ROLE_CUSTOMER,
        ]);

        $this->postJson('/api/auth/login', [
            'email' => 'minhkhoa@example.com',
            'password' => 'WrongPassword!',
        ])->assertUnprocessable();
    }

    public function test_role_authorization_for_guest_customer_and_admin(): void
    {
        // 1. Khach vang lai (Guest) -> bi chan 401
        $this->getJson('/api/auth/me')->assertUnauthorized();
        $this->getJson('/api/my/profile')->assertUnauthorized();
        $this->getJson('/api/admin/me')->assertUnauthorized();

        // 2. Khach hang (Customer) -> vao duoc /api/my/* nhung bi chan 403 o /api/admin/*
        $customer = User::query()->create([
            'name' => 'Khách hàng',
            'email' => 'customer@example.com',
            'password' => Hash::make('Customer@123456'),
            'role' => User::ROLE_CUSTOMER,
        ]);
        $customerToken = $customer->createToken('test')->plainTextToken;

        $this->withToken($customerToken)
            ->getJson('/api/my/profile')
            ->assertOk()
            ->assertJsonPath('user.role', User::ROLE_CUSTOMER);

        $this->withToken($customerToken)
            ->getJson('/api/admin/me')
            ->assertForbidden();

        // 3. Quan tri vien (Admin) -> vao duoc ca /api/admin/* va /api/my/*
        $admin = User::query()->create([
            'name' => 'Quản trị viên',
            'email' => 'admin@baohiem-abc.local',
            'password' => Hash::make('Admin@123456'),
            'role' => User::ROLE_ADMIN,
        ]);
        $adminToken = $admin->createToken('test')->plainTextToken;

        $this->app['auth']->forgetGuards();

        $this->withToken($adminToken)
            ->getJson('/api/admin/me')
            ->assertOk()
            ->assertJsonPath('user.role', User::ROLE_ADMIN);

        $this->withToken($adminToken)
            ->getJson('/api/my/profile')
            ->assertOk();
    }
}
