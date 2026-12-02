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

            $table->foreignId('user_id')
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignId('canteen_id')
                ->constrained('canteens')
                ->restrictOnDelete();

            $table->foreignId('address_id')
                ->nullable()
                ->constrained('address')
                ->nullOnDelete();

            $table->string('order_number')->unique();

            $table->string('status')->default('pending_payment');

            $table->unsignedInteger('subtotal_centavos');
            $table->unsignedInteger('delivery_fee_centavos')->default(0);
            $table->unsignedInteger('total_centavos');

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index(['canteen_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
