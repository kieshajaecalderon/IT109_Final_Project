<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::table('payments', function (Blueprint $table) {
            $table->string('xendit_session_id')->nullable()->unique();
            $table->string('xendit_payment_id')->nullable()->index();
            $table->timestamp('expires_at')->nullable();
            $table->jsonb('provider_response')->nullable();
        });
    }
    public function down(): void {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropUnique(['xendit_session_id']);
            $table->dropColumn(['xendit_session_id','xendit_payment_id','expires_at','provider_response']);
        });
    }
};
