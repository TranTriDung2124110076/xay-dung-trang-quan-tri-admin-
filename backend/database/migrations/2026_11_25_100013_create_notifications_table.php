<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->char('uuid', 36)->unique();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->enum('type', [
                'reminder',
                'budget_warning',
                'budget_exceeded',
                'savings_goal',
                'recurring_due',
                'sync_status',
                'system'
            ]);
            $table->string('title', 150);
            $table->string('title_en', 150)->nullable();
            $table->text('message');
            $table->text('message_en')->nullable();
            $table->string('reference_type', 50)->nullable();
            $table->char('reference_uuid', 36)->nullable();
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'is_read', 'created_at'], 'idx_notif_user_read');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};