<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('wallets', function (Blueprint $table) {
            $table->decimal('interest_rate', 5, 2)->default(0)->after('current_balance');
            $table->decimal('accrued_interest', 19, 4)->default(0)->after('interest_rate');
            $table->date('interest_last_accrued_on')->nullable()->after('accrued_interest');
        });

        $vndCurrencyId = DB::table('currencies')->where('code', 'VND')->value('id');

        if ($vndCurrencyId) {
            DB::table('wallets')
                ->where('type', 'bank')
                ->where('currency_id', $vndCurrencyId)
                ->update([
                    'interest_rate' => 4,
                    'interest_last_accrued_on' => now()->toDateString(),
                ]);
        }
    }

    public function down(): void
    {
        Schema::table('wallets', function (Blueprint $table) {
            $table->dropColumn(['interest_rate', 'accrued_interest', 'interest_last_accrued_on']);
        });
    }
};
