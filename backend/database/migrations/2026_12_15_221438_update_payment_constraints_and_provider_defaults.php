<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {

            // Enforce one payment record per order.
            $table->unique('order_id');

            // Set Xendit as the default payment provider.
            $table->string('provider')
                ->default('xendit')
                ->change();
        });

        Schema::table('webhook_events', function (Blueprint $table) {

            // Set Xendit as the default webhook provider.
            $table->string('provider')
                ->default('xendit')
                ->change();
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {

            $table->dropUnique(['order_id']);

            $table->string('provider')
                ->default('paymongo')
                ->change();
        });

        Schema::table('webhook_events', function (Blueprint $table) {

            $table->string('provider')
                ->default('paymongo')
                ->change();
        });
    }
};
