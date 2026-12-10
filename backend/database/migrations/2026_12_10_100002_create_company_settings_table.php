<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('company_settings', function (Blueprint $table) {
            $table->id();
            $table->string('company_name');
            $table->string('short_name')->default('BẢO HIỂM ABC');
            $table->string('logo_path')->nullable();
            $table->string('tax_code', 50)->nullable();
            $table->string('address')->nullable();
            $table->string('hotline', 30)->default('1900 xxxx');
            $table->string('support_email')->nullable();
            $table->decimal('vat_rate', 5, 2)->default(10.00);
            $table->string('policy_rules_version', 50)->default('QT-XM-2027.1');
            $table->string('policy_rules_pdf_path')->nullable();
            $table->string('watermark_text')->default('BẢN THỬ NGHIỆM – KHÔNG CÓ GIÁ TRỊ');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('company_settings');
    }
};
