<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Job dinh ky: moi phut quet chuyen don Cho thanh toan qua 30 phut sang Het han (CN3)
Schedule::command('orders:expire-pending')->everyMinute()->withoutOverlapping();
