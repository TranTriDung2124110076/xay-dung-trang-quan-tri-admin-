<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('budgets', function (Blueprint $table) {
            $table->id();
            $table->char('uuid', 36)->unique();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->foreignId('wallet_id')->nullable()->constrained('wallets')->nullOnDelete();
            $table->string('name', 150);
            $table->unsignedTinyInteger('month');
            $table->unsignedSmallInteger('year');
            $table->date('start_date');
            $table->date('end_date');
            $table->decimal('total_limit', 19, 4);
            $table->decimal('spent_amount', 19, 4)->default(0);
            $table->decimal('warning_threshold', 5, 2)->default(80.00);
            $table->boolean('is_warning_notified')->default(false);
            $table->boolean('is_exceeded_notified')->default(false);
            $table->text('note')->nullable();
            $table->unsignedInteger('version')->default(1);
            $table->timestamp('synced_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['user_id', 'year', 'month'], 'idx_budgets_user_period');
        });

        Schema::create('budget_categories', function (Blueprint $table) {
            $table->id();
            $table->char('uuid', 36)->unique();
            $table->foreignId('budget_id')->constrained('budgets')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('categories')->cascadeOnDelete();
            $table->decimal('limit_amount', 19, 4);
            $table->decimal('spent_amount', 19, 4)->default(0);
            $table->decimal('warning_threshold', 5, 2)->default(80.00);
            $table->boolean('is_warning_notified')->default(false);
            $table->boolean('is_exceeded_notified')->default(false);
            $table->timestamps();

            $table->unique(['budget_id', 'category_id'], 'uq_budget_category');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('budget_categories');
        Schema::dropIfExists('budgets');
    }
};