<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ipn_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->string('order_code', 80)->nullable()->index();
            $table->string('driver', 20); // momo | fake
            $table->string('gateway_trans_id', 100)->nullable()->index();
            $table->unsignedBigInteger('amount')->nullable();
            $table->string('result_code', 30)->nullable();
            $table->boolean('signature_valid')->default(false)->index();
            // processed | duplicate_ignored | invalid_signature | amount_mismatch | order_not_found | order_expired | payment_failed
            $table->string('process_status', 40)->index();
            $table->string('note')->nullable();
            $table->json('raw_payload');
            $table->timestamp('received_at')->useCurrent();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ipn_logs');
    }
};
