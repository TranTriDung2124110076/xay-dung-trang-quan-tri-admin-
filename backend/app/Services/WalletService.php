<?php

namespace App\Services;

use App\Models\Currency;
use App\Models\User;
use App\Models\Wallet;
use Illuminate\Support\Facades\DB;

/**
 * Dịch vụ quản lý Ví tiền và tính toán số dư quy đổi về tiền tệ chính.
 */
class WalletService
{
    public function __construct(private readonly CurrencyService $currencyService) {}

    /**
     * Tạo ví mới cho người dùng. Khi mới tạo, current_balance = initial_balance.
     */
    public function createWallet(User $user, array $data): Wallet
    {
        return DB::transaction(function () use ($user, $data) {
            $currency = isset($data['currency_id'])
                ? Currency::findOrFail($data['currency_id'])
                : Currency::where('code', $data['currency_code'] ?? 'VND')->firstOrFail();

            $initialBalance = $this->currencyService->roundByCurrency($data['initial_balance'] ?? 0, $currency);
            $interestRate = $data['type'] === 'bank' && $currency->code === 'VND'
                ? ($data['interest_rate'] ?? 4)
                : 0;

            $wallet = Wallet::create([
                'uuid' => $data['uuid'] ?? null,
                'user_id' => $user->id,
                'currency_id' => $currency->id,
                'name' => $data['name'],
                'type' => $data['type'],
                'initial_balance' => $initialBalance,
                'current_balance' => $initialBalance,
                'interest_rate' => $interestRate,
                'accrued_interest' => '0.0000',
                'interest_last_accrued_on' => now()->toDateString(),
                'color' => $data['color'] ?? '#1976D2',
                'icon' => $data['icon'] ?? 'wallet',
                'note' => $data['note'] ?? null,
                'is_included_in_total' => $data['is_included_in_total'] ?? true,
                'is_active' => $data['is_active'] ?? true,
                'version' => 1,
                'synced_at' => now(),
            ]);

            return $wallet->load('currency');
        });
    }

    /**
     * Cập nhật thông tin ví. Nếu người dùng điều chỉnh initial_balance,
     * current_balance được cộng/trừ phần chênh lệch tương ứng để bảo toàn lịch sử giao dịch.
     */
    public function updateWallet(Wallet $wallet, array $data): Wallet
    {
        return DB::transaction(function () use ($wallet, $data) {
            $lockedWallet = Wallet::where('id', $wallet->id)->lockForUpdate()->firstOrFail();

            if (isset($data['currency_code'])) {
                $currency = Currency::where('code', $data['currency_code'])->firstOrFail();
                $data['currency_id'] = $currency->id;
                unset($data['currency_code']);
            }

            $enablingBankInterest = ($data['type'] ?? null) === 'bank' && $lockedWallet->type !== 'bank';
            $changingInterestRate = array_key_exists('interest_rate', $data)
                && (float) $data['interest_rate'] !== (float) $lockedWallet->interest_rate;

            if (
                ($data['type'] ?? null) === 'bank'
                && $lockedWallet->type !== 'bank'
                && ! array_key_exists('interest_rate', $data)
                && $lockedWallet->currency->code === 'VND'
            ) {
                $data['interest_rate'] = 4;
            }

            if ($enablingBankInterest || $changingInterestRate) {
                $lockedWallet->interest_last_accrued_on = now()->toDateString();
            }

            if (array_key_exists('initial_balance', $data)) {
                $delta = (float) $data['initial_balance'] - (float) $lockedWallet->initial_balance;
                $lockedWallet->initial_balance = number_format((float) $data['initial_balance'], 4, '.', '');
                $lockedWallet->current_balance = number_format((float) $lockedWallet->current_balance + $delta, 4, '.', '');
                unset($data['initial_balance']);
            }

            $lockedWallet->fill($data);
            $lockedWallet->version = (int) $lockedWallet->version + 1;
            $lockedWallet->synced_at = now();
            $lockedWallet->save();

            return $lockedWallet->load('currency');
        });
    }

    /**
     * Tính tổng tài sản ròng (Net Worth) của người dùng quy đổi về tiền tệ chính.
     */
    public function calculateTotalNetWorth(User $user): array
    {
        $user->loadMissing('primaryCurrency');
        $primaryCurrency = $user->primaryCurrency ?: Currency::where('is_default', true)->first();

        $wallets = Wallet::with('currency')
            ->where('user_id', $user->id)
            ->where('is_active', true)
            ->where('is_included_in_total', true)
            ->get();

        $totalInPrimary = 0.0;
        foreach ($wallets as $wallet) {
            $rate = $this->currencyService->getRateAt($wallet->currency_id, $primaryCurrency->id);
            $converted = $this->currencyService->convertAmount($wallet->current_balance, $rate, $primaryCurrency);
            $totalInPrimary += (float) $converted;
        }

        return [
            'total_net_worth' => $this->currencyService->roundByCurrency($totalInPrimary, $primaryCurrency),
            'primary_currency_code' => $primaryCurrency->code,
            'primary_currency_symbol' => $primaryCurrency->symbol,
        ];
    }
}
