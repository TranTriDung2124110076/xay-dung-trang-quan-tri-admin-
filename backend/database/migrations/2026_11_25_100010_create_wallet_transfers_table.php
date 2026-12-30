<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('wallet_transfers', function (Blueprint $table) {
            $table->id();
            $table->char('uuid', 36)->unique();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('from_wallet_id')->constrained('wallets')->restrictOnDelete();
            $table->foreignId('to_wallet_id')->constrained('wallets')->restrictOnDelete();
            $table->foreignId('from_currency_id')->constrained('currencies')->restrictOnDelete();
            $table->foreignId('to_currency_id')->constrained('currencies')->restrictOnDelete();
            $table->decimal('source_amount', 19, 4)->comment('Số tiền trừ ví nguồn');
            $table->decimal('exchange_rate', 19, 8)->default(1.00000000)->comment('Tỷ giá tại thời điểm chuyển');
            $table->decimal('destination_amount', 19, 4)->comment('Số tiền cộng ví nhận');
            $table->decimal('transfer_fee', 19, 4)->default(0)->comment('Phí chuyển tiền trừ từ ví nguồn');
            $table->dateTime('transfer_date');
            $table->text('note')->nullable();
            $table->unsignedInteger('version')->default(1);
            $table->timestamp('synced_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['user_id', 'transfer_date'], 'idx_transfers_user_date');
            $table->index('from_wallet_id', 'idx_transfers_from');
            $table->index('to_wallet_id', 'idx_transfers_to');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wallet_transfers');
    }
};