<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::table('canteens', function(Blueprint $table) {
            $table->string('region_name')->nullable();
            $table->string('province_name')->nullable();
            $table->string('city_name')->nullable();
            $table->string('barangay_name')->nullable();
        });
    }
    public function down(): void {
        Schema::table('canteens', function(Blueprint $table) {
            $table->dropColumn(['region_name','province_name','city_name','barangay_name']);
        });
    }
};
