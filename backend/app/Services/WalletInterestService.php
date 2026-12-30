<?php

namespace App\Services;

use App\Models\Category;
use App\Models\User;
use App\Models\Wallet;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class WalletInterestService
{
    public function __construct(
        private readonly TransactionService $transactionService,
        private readonly CurrencyService $currencyService,
    ) {}

    public function accrueAll(?CarbonImmutable $asOf = null): int
    {
        $asOf ??= CarbonImmutable::today();
        $creditedWallets = 0;

        Wallet::query()
            ->where('type', 'bank')
            ->where('is_active', true)
            ->where('interest_rate', '>', 0)
            ->whereHas('currency', fn ($query) => $query->where('code', 'VND'))
            ->orderBy('id')
            ->pluck('id')
            ->each(function (int $walletId) use ($asOf, &$creditedWallets) {
                $creditedWallets += $this->accrueWallet($walletId, $asOf);
            });

        return $creditedWallets;
    }

    public function accrueForUser(User $user, ?int $walletId = null, ?CarbonImmutable $asOf = null): void
    {
        $asOf ??= CarbonImmutable::today();

        $wallets = Wallet::query()
            ->where('user_id', $user->id)
            ->where('type', 'bank')
            ->where('is_active', true)
            ->where('interest_rate', '>', 0)
            ->whereHas('currency', fn ($query) => $query->where('code', 'VND'));

        if ($walletId !== null) {
            $wallets->whereKey($walletId);
        }

        $wallets->orderBy('id')->pluck('id')->each(
            fn (int $id) => $this->accrueWallet($id, $asOf)
        );
    }

    private function accrueWallet(int $walletId, CarbonImmutable $asOf): int
    {
        return DB::transaction(function () use ($walletId, $asOf) {
            $wallet = Wallet::with(['currency', 'user.primaryCurrency'])
                ->whereKey($walletId)
                ->lockForUpdate()
                ->first();

            if (! $wallet || ! $wallet->is_active || $wallet->type !== 'bank' || $wallet->currency->code !== 'VND') {
                return 0;
            }

            if (! $wallet->interest_last_accrued_on) {
                $wallet->interest_last_accrued_on = $asOf->toDateString();
                $wallet->save();

                return 0;
            }

            $lastAccruedOn = CarbonImmutable::parse($wallet->interest_last_accrued_on)->startOfDay();

            if ($lastAccruedOn->greaterThanOrEqualTo($asOf)) {
                return 0;
            }

            $accruedInterest = (float) $wallet->accrued_interest;
            $credited = 0;

            for ($day = $lastAccruedOn->addDay(); $day->lessThanOrEqualTo($asOf); $day = $day->addDay()) {
                $daysInYear = $day->isLeapYear() ? 366 : 365;
                $dailyInterest = max(0, (float) $wallet->current_balance)
                    * ((float) $wallet->interest_rate / 100)
                    / $daysInYear;
                $accruedInterest += $dailyInterest;

                if ($day->day === $day->daysInMonth) {
                    $payout = $this->currencyService->roundByCurrency($accruedInterest, $wallet->currency);

                    if ((float) $payout > 0) {
                        $this->transactionService->createTransaction($wallet->user, [
                            'wallet_id' => $wallet->id,
                            'category_id' => $this->interestCategory()->id,
                            'type' => 'income',
                            'amount' => $payout,
                            'transaction_date' => $day->endOfDay()->toDateTimeString(),
                            'title' => 'Lãi tiền gửi tháng '.$day->format('m/Y'),
                            'note' => 'Lãi ước tính theo mức '.$wallet->interest_rate.'%/năm; không phải lãi ngân hàng xác nhận.',
                        ]);
                        $accruedInterest = max(0, $accruedInterest - (float) $payout);
                        $credited++;
                        $wallet->refresh();
                        $wallet->load(['currency', 'user.primaryCurrency']);
                    }
                }
            }

            $wallet->accrued_interest = number_format($accruedInterest, 4, '.', '');
            $wallet->interest_last_accrued_on = $asOf->toDateString();
            $wallet->version = (int) $wallet->version + 1;
            $wallet->synced_at = now();
            $wallet->save();

            return $credited;
        });
    }

    private function interestCategory(): Category
    {
        return Category::firstOrCreate(
            [
                'name' => 'Lãi tiền gửi',
                'type' => 'income',
                'is_system' => true,
            ],
            [
                'name_en' => 'Savings Interest',
                'user_id' => null,
                'icon' => 'bank-plus',
                'color' => '#00897B',
                'is_active' => true,
                'sort_order' => 6,
            ]
        );
    }
}
