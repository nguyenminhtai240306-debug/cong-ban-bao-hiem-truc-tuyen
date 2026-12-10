<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->string('driver', 20); // momo | fake
            $table->string('request_id', 80)->unique();
            $table->string('gateway_order_id', 80)->index();
            $table->string('gateway_trans_id', 100)->nullable()->index();
            $table->unsignedBigInteger('amount');
            $table->string('status', 20)->default('initiated')->index(); // initiated | succeeded | failed | cancelled
            $table->text('pay_url')->nullable();
            $table->string('result_code', 30)->nullable();
            $table->string('message')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_transactions');
    }
};
