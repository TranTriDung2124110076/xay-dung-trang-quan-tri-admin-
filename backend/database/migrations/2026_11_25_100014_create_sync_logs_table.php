<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sync_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('device_uuid', 100);
            $table->char('idempotency_key', 36)->unique()->comment('Khóa chống thực thi lặp thao tác đồng bộ');
            $table->enum('entity_type', [
                'wallet',
                'category',
                'transaction',
                'wallet_transfer',
                'budget',
                'savings_goal',
                'savings_contribution',
                'recurring_transaction'
            ]);
            $table->char('entity_uuid', 36);
            $table->enum('operation', ['create', 'update', 'delete']);
            $table->unsignedInteger('client_version')->default(1);
            $table->unsignedInteger('server_version')->nullable();
            $table->enum('status', ['processing', 'success', 'conflict', 'failed']);
            $table->json('client_payload')->nullable();
            $table->json('conflict_server_snapshot')->nullable();
            $table->text('error_message')->nullable();
            $table->timestamp('processed_at')->useCurrent();
            $table->timestamps();

            $table->index(['user_id', 'entity_type', 'entity_uuid'], 'idx_sync_user_entity');
            $table->index('status', 'idx_sync_status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sync_logs');
    }
};