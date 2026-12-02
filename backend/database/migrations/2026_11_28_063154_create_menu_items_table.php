<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('menu_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('canteen_id')
                ->constrained('canteens')
                ->cascadeOnDelete();

            $table->string('name');
            $table->text('description')->nullable();
            $table->string('image_url')->nullable();

            // Store money in centavos, never floating-point values.
            $table->unsignedInteger('price_centavos');

            $table->boolean('is_available')->default(true);
            $table->unsignedInteger('preparation_time_minutes')->nullable();

            $table->timestamps();

            $table->index(['canteen_id', 'is_available']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('menu_items');
    }
};
