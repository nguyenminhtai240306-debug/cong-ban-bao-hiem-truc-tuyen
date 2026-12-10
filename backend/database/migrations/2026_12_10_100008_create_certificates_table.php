<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            // Unique rang buoc o tang DB de khong bao gio cap 2 GCN cho cung 1 don
            $table->foreignId('order_id')->unique()->constrained('orders')->restrictOnDelete();
            $table->string('certificate_number', 50)->unique();
            // Ma kho doan dung cho duong dan QR (khong dung so GCN tang dan)
            $table->string('lookup_token', 64)->unique();
            $table->string('pdf_path')->nullable();
            $table->timestamp('issued_at');
            $table->timestamp('email_sent_at')->nullable();
            $table->unsignedSmallInteger('email_attempts')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('certificates');
    }
};
