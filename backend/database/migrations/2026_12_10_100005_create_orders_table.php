<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_code', 40)->unique();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('quote_id')->nullable()->constrained('quotes')->nullOnDelete();
            $table->foreignId('vehicle_type_id')->constrained('vehicle_types')->restrictOnDelete();

            // Snapshot ten loai xe & phi tai thoi diem tao don (khong bi anh huong khi admin sua bieu phi)
            $table->string('vehicle_type_name');
            $table->unsignedTinyInteger('years');
            $table->date('start_date');
            $table->date('end_date');
            $table->unsignedBigInteger('unit_price');
            $table->unsignedBigInteger('base_fee');
            $table->decimal('vat_rate', 5, 2);
            $table->unsignedBigInteger('vat_amount');
            $table->unsignedBigInteger('total_amount');

            // Thong tin chu xe & phuong tien
            $table->string('owner_name');
            $table->string('owner_phone', 20)->index();
            $table->string('owner_email')->index();
            $table->string('owner_address');
            $table->string('license_plate', 30)->index();
            $table->string('chassis_number', 50)->nullable();
            $table->string('engine_number', 50)->nullable();

            // Xac nhan dong y quy tac bao hiem
            $table->string('policy_rules_version', 50);
            $table->timestamp('agreed_terms_at');

            // Trang thai don hang: pending | paid | failed | expired
            $table->string('status', 20)->default('pending')->index();
            $table->timestamp('expires_at')->index();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
