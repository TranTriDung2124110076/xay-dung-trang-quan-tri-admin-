<?php

namespace Tests\Feature;

use App\Models\Transaction;
use App\Models\User;
use App\Models\Wallet;
use Carbon\Carbon;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class WalletInterestTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();

        if (User::count() === 0) {
            $this->seed(DatabaseSeeder::class);
        }
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_vnd_bank_wallet_defaults_to_demo_interest_rate(): void
    {
        $user = User::where('username', 'trantridung')->firstOrFail();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/wallets', [
                'name' => 'Ví ngân hàng kiểm thử lãi',
                'type' => 'bank',
                'currency_code' => 'VND',
                'initial_balance' => 1000000,
            ])
            ->assertCreated()
            ->assertJsonPath('data.interest_rate', '4.00')
            ->assertJsonPath('data.accrued_interest', '0.0000');
    }

    public function test_month_end_interest_is_recorded_once_as_income_and_added_to_balance(): void
    {
        $user = User::where('username', 'trantridung')->firstOrFail();
        $wallet = Wallet::where('user_id', $user->id)
            ->where('name', 'Ngân hàng Vietcombank')
            ->firstOrFail();
        $wallet->forceFill([
            'current_balance' => '1000000.0000',
            'interest_rate' => '4.00',
            'accrued_interest' => '0.0000',
            'interest_last_accrued_on' => '2026-01-01',
        ])->save();

        Carbon::setTestNow('2026-01-31 23:59:00');

        $this->artisan('wallets:accrue-interest')->assertSuccessful();

        $interestTransaction = Transaction::where('wallet_id', $wallet->id)
            ->where('title', 'Lãi tiền gửi tháng 01/2026')
            ->firstOrFail();

        $this->assertSame('3288.0000', $interestTransaction->amount);
        $this->assertSame('1003288.0000', $wallet->fresh()->current_balance);

        $this->artisan('wallets:accrue-interest')->assertSuccessful();

        $this->assertSame(1, Transaction::where('wallet_id', $wallet->id)
            ->where('title', 'Lãi tiền gửi tháng 01/2026')
            ->count());
        $this->assertSame('1003288.0000', $wallet->fresh()->current_balance);
    }
}
