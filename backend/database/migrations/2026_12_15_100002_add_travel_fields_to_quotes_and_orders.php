<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('quotes', function (Blueprint $table) {
            $table->string('product_type', 20)->default('motorbike')->after('quote_code')->index();
            $table->unsignedBigInteger('vehicle_type_id')->nullable()->change();
            $table->foreignId('travel_package_id')->nullable()->after('vehicle_type_id')->constrained('travel_packages')->restrictOnDelete();
            $table->unsignedTinyInteger('years')->nullable()->change();
            $table->unsignedTinyInteger('trip_days')->nullable()->after('years');
            $table->unsignedTinyInteger('travelers_count')->nullable()->after('trip_days');
            $table->string('destination', 120)->nullable()->after('travelers_count');
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->string('product_type', 20)->default('motorbike')->after('quote_id')->index();
            $table->unsignedBigInteger('vehicle_type_id')->nullable()->change();
            $table->foreignId('travel_package_id')->nullable()->after('vehicle_type_id')->constrained('travel_packages')->restrictOnDelete();
            $table->string('vehicle_type_name')->nullable()->change();
            $table->string('travel_package_name', 120)->nullable()->after('vehicle_type_name');
            $table->unsignedTinyInteger('years')->nullable()->change();
            $table->unsignedTinyInteger('trip_days')->nullable()->after('years');
            $table->unsignedTinyInteger('travelers_count')->nullable()->after('trip_days');
            $table->string('destination', 120)->nullable()->after('travelers_count');
            $table->string('license_plate', 30)->nullable()->change();
            $table->json('travelers')->nullable()->after('engine_number');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropConstrainedForeignId('travel_package_id');
            $table->dropColumn([
                'product_type',
                'travel_package_name',
                'trip_days',
                'travelers_count',
                'destination',
                'travelers',
            ]);
        });

        Schema::table('quotes', function (Blueprint $table) {
            $table->dropConstrainedForeignId('travel_package_id');
            $table->dropColumn([
                'product_type',
                'trip_days',
                'travelers_count',
                'destination',
            ]);
        });
    }
};
