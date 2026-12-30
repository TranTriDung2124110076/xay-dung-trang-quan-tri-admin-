<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('recurring_transactions', function (Blueprint $table) {
            $table->id();
            $table->char('uuid', 36)->unique();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('wallet_id')->constrained('wallets')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('categories')->restrictOnDelete();
            $table->foreignId('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->string('title', 150);
            $table->enum('type', ['income', 'expense']);
            $table->decimal('amount', 19, 4);
            $table->enum('frequency', ['daily', 'weekly', 'monthly', 'yearly']);
            $table->unsignedSmallInteger('interval_count')->default(1);
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->date('next_due_date');
            $table->date('last_processed_date')->nullable()->comment('Chống tạo giao dịch định kỳ trùng lặp');
            $table->boolean('auto_create_transaction')->default(false);
            $table->boolean('is_active')->default(true);
            $table->text('note')->nullable();
            $table->unsignedInteger('version')->default(1);
            $table->timestamp('synced_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['is_active', 'next_due_date'], 'idx_recurring_due');
            $table->index('user_id', 'idx_recurring_user');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recurring_transactions');
    }
};