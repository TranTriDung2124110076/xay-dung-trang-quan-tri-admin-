<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->char('uuid', 36)->unique()->comment('UUID chống tạo trùng khi đồng bộ ngoại tuyến');
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('wallet_id')->constrained('wallets')->restrictOnDelete();
            $table->foreignId('category_id')->constrained('categories')->restrictOnDelete();
            $table->foreignId('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->enum('type', ['income', 'expense']);
            $table->decimal('amount', 19, 4)->comment('Số tiền theo loại tiền của ví');
            $table->foreignId('primary_currency_id')->constrained('currencies')->restrictOnDelete();
            $table->decimal('exchange_rate', 19, 8)->default(1.00000000)->comment('Tỷ giá lịch sử cố định tại thời điểm giao dịch');
            $table->decimal('converted_amount', 19, 4)->comment('Số tiền quy đổi sang tiền tệ chính');
            $table->dateTime('transaction_date');
            $table->string('title', 150)->nullable();
            $table->text('note')->nullable();
            $table->string('location', 255)->nullable();
            $table->foreignId('recurring_transaction_id')->nullable()->constrained('recurring_transactions')->nullOnDelete();
            $table->boolean('created_offline')->default(false);
            $table->unsignedInteger('version')->default(1);
            $table->timestamp('synced_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['user_id', 'transaction_date'], 'idx_tx_user_date');
            $table->index(['user_id', 'wallet_id'], 'idx_tx_user_wallet');
            $table->index(['user_id', 'category_id'], 'idx_tx_user_category');
            $table->index(['user_id', 'type'], 'idx_tx_user_type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};