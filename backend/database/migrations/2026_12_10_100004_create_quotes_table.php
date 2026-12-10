<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quotes', function (Blueprint $table) {
            $table->id();
            $table->string('quote_code', 40)->unique();
            $table->foreignId('vehicle_type_id')->constrained('vehicle_types')->restrictOnDelete();
            $table->unsignedTinyInteger('years'); // 1 - 3 nam
            $table->date('start_date');
            $table->date('end_date');
            $table->unsignedBigInteger('unit_price');   // Don gia 1 nam chua VAT tai thoi diem bao gia
            $table->unsignedBigInteger('base_fee');     // unit_price * years
            $table->decimal('vat_rate', 5, 2);
            $table->unsignedBigInteger('vat_amount');
            $table->unsignedBigInteger('total_amount'); // base_fee + vat_amount
            $table->timestamp('expires_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quotes');
    }
};
