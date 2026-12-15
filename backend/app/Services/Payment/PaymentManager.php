<?php

namespace App\Services\Payment;

use InvalidArgumentException;

class PaymentManager
{
    public function __construct(
        private readonly FakePaymentDriver $fakeDriver,
        private readonly MomoPaymentDriver $momoDriver,
    ) {
    }

    public function driver(?string $name = null): PaymentDriverInterface
    {
        $selected = strtolower($name ?: (string) config('payment.driver', 'fake'));

        return match ($selected) {
            'fake' => $this->fakeDriver,
            'momo' => $this->momoDriver,
            default => throw new InvalidArgumentException("Cổng thanh toán [{$selected}] chưa được hỗ trợ."),
        };
    }
}
