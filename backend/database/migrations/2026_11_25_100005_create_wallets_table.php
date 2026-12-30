<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('wallets', function (Blueprint $table) {
            $table->id();
            $table->char('uuid', 36)->unique()->comment('UUID đồng bộ ngoại tuyến');
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->string('name', 100);
            $table->enum('type', ['cash', 'bank', 'e_wallet', 'savings', 'other'])->default('cash');
            $table->decimal('initial_balance', 19, 4)->default(0);
            $table->decimal('current_balance', 19, 4)->default(0);
            $table->string('color', 20)->default('#1976D2');
            $table->string('icon', 50)->default('wallet');
            $table->string('note', 255)->nullable();
            $table->boolean('is_included_in_total')->default(true);
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('version')->default(1);
            $table->timestamp('synced_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['user_id', 'is_active'], 'idx_wallets_user_active');
            $table->index('currency_id', 'idx_wallets_currency');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wallets');
    }
};