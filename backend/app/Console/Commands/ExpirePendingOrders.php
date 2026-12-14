<?php

namespace App\Console\Commands;

use App\Models\Order;
use Illuminate\Console\Command;

class ExpirePendingOrders extends Command
{
    protected $signature = 'orders:expire-pending';

    protected $description = 'Chuyển các đơn Chờ thanh toán / Thất bại quá 30 phút sang trạng thái Hết hạn';

    public function handle(): int
    {
        $updated = Order::query()
            ->whereIn('status', [Order::STATUS_PENDING, Order::STATUS_FAILED])
            ->where('expires_at', '<=', now())
            ->update([
                'status' => Order::STATUS_EXPIRED,
                'updated_at' => now(),
            ]);

        $this->info("Đã chuyển {$updated} đơn quá hạn sang trạng thái hết hạn.");

        return self::SUCCESS;
    }
}
