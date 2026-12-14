<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    public const ROLE_CUSTOMER = 'customer';
    public const ROLE_ADMIN = 'admin';

    public const DEFAULT_NOTIFICATION_SETTINGS = [
        'email_certificate' => true,
        'email_order_status' => true,
        'email_expiry_reminder' => true,
        'reminder_days_before' => 7,
        'otp_security_alert' => true,
        'email_promotions' => false,
    ];

    protected $fillable = [
        'name',
        'email',
        'phone',
        'address',
        'phone_verified_at',
        'notification_settings',
        'password',
        'role',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'phone_verified_at' => 'datetime',
            'notification_settings' => 'array',
            'password' => 'hashed',
        ];
    }

    public function resolvedNotificationSettings(): array
    {
        $saved = is_array($this->notification_settings) ? $this->notification_settings : [];

        return array_merge(self::DEFAULT_NOTIFICATION_SETTINGS, $saved);
    }

    public function hasVerifiedPhone(?string $phone = null): bool
    {
        if (! $this->phone_verified_at || ! $this->phone) {
            return false;
        }

        if ($phone !== null) {
            return $this->phone === $phone;
        }

        return true;
    }

    public function isAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
