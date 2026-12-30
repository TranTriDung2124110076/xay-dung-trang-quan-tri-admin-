<?php

namespace App\Services;

use App\Models\Currency;
use App\Models\Notification;
use App\Models\SavingsContribution;
use App\Models\SavingsGoal;
use App\Models\User;
use App\Models\Wallet;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Dịch vụ quản lý Mục tiêu tiết kiệm và Lịch sử đóng góp.
 */
class SavingsService
{
    public function __construct(private readonly CurrencyService $currencyService)
    {
    }

    public function createGoal(User $user, array $data): SavingsGoal
    {
        return DB::transaction(function () use ($user, $data) {
            $currency = isset($data['currency_id'])
                ? Currency::findOrFail($data['currency_id'])
                : ($user->primaryCurrency ?: Currency::where('is_default', true)->firstOrFail());

            if (!empty($data['wallet_id'])) {
                $wallet = Wallet::where('id', $data['wallet_id'])->where('user_id', $user->id)->first();
                if (!$wallet) {
                    throw ValidationException::withMessages([
                        'wallet_id' => [__('messages.wallet.not_owned')],
                    ]);
                }
            }

            $targetAmount = $this->currencyService->roundByCurrency($data['target_amount'], $currency);
            $currentAmount = $this->currencyService->roundByCurrency($data['current_amount'] ?? 0, $currency);
            $isCompleted = (float) $currentAmount >= (float) $targetAmount;

            $goal = SavingsGoal::create([
                'uuid' => $data['uuid'] ?? null,
                'user_id' => $user->id,
                'currency_id' => $currency->id,
                'wallet_id' => $data['wallet_id'] ?? null,
                'name' => $data['name'],
                'target_amount' => $targetAmount,
                'current_amount' => $currentAmount,
                'start_date' => $data['start_date'] ?? now()->toDateString(),
                'deadline_date' => $data['deadline_date'],
                'color' => $data['color'] ?? '#2E7D32',
                'icon' => $data['icon'] ?? 'piggy-bank',
                'status' => $isCompleted ? 'completed' : 'in_progress',
                'completed_at' => $isCompleted ? now() : null,
                'note' => $data['note'] ?? null,
                'version' => 1,
                'synced_at' => now(),
            ]);

            return $goal->load(['currency', 'wallet', 'contributions.fromWallet']);
        });
    }

    public function updateGoal(User $user, SavingsGoal $goal, array $data): SavingsGoal
    {
        return DB::transaction(function () use ($user, $goal, $data) {
            if (!empty($data['wallet_id'])) {
                $wallet = Wallet::where('id', $data['wallet_id'])->where('user_id', $user->id)->first();
                if (!$wallet) {
                    throw ValidationException::withMessages([
                        'wallet_id' => [__('messages.wallet.not_owned')],
                    ]);
                }
            }

            $goal->fill($data);

            if ((float) $goal->current_amount >= (float) $goal->target_amount && $goal->status === 'in_progress') {
                $goal->status = 'completed';
                $goal->completed_at = $goal->completed_at ?? now();
            }

            $goal->version = (int) $goal->version + 1;
            $goal->synced_at = now();
            $goal->save();

            return $goal->load(['currency', 'wallet', 'contributions.fromWallet']);
        });
    }

    /**
     * Ghi nhận một khoản đóng góp vào mục tiêu tiết kiệm.
     * Nếu có chọn ví nguồn (from_wallet_id), tự động trừ số dư ví nguồn và quy đổi tỷ giá sang tiền tệ của mục tiêu.
     */
    public function addContribution(User $user, SavingsGoal $goal, array $data): SavingsContribution
    {
        return DB::transaction(function () use ($user, $goal, $data) {
            $lockedGoal = SavingsGoal::with('currency')
                ->where('id', $goal->id)
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->firstOrFail();

            $contribDate = isset($data['contribution_date']) ? Carbon::parse($data['contribution_date']) : now();
            $fromWallet = null;

            if (!empty($data['from_wallet_id'])) {
                $fromWallet = Wallet::with('currency')
                    ->where('id', $data['from_wallet_id'])
                    ->where('user_id', $user->id)
                    ->lockForUpdate()
                    ->first();

                if (!$fromWallet) {
                    throw ValidationException::withMessages([
                        'from_wallet_id' => [__('messages.wallet.not_owned')],
                    ]);
                }

                $amount = (float) $this->currencyService->roundByCurrency($data['amount'], $fromWallet->currency);

                if ((float) $fromWallet->current_balance < $amount) {
                    throw ValidationException::withMessages([
                        'amount' => [__('messages.transfer.insufficient_balance')],
                    ]);
                }

                $fromWallet->current_balance = number_format((float) $fromWallet->current_balance - $amount, 4, '.', '');
                $fromWallet->version = (int) $fromWallet->version + 1;
                $fromWallet->save();

                $currencyId = $fromWallet->currency_id;
                $exchangeRate = !empty($data['exchange_rate'])
                    ? number_format((float) $data['exchange_rate'], 8, '.', '')
                    : $this->currencyService->getRateAt($currencyId, $lockedGoal->currency_id, $contribDate);
            } else {
                $currencyId = $lockedGoal->currency_id;
                $amount = (float) $this->currencyService->roundByCurrency($data['amount'], $lockedGoal->currency);
                $exchangeRate = '1.00000000';
            }

            $goalAddedAmount = $this->currencyService->convertAmount($amount, $exchangeRate, $lockedGoal->currency);

            $contribution = SavingsContribution::create([
                'uuid' => $data['uuid'] ?? null,
                'savings_goal_id' => $lockedGoal->id,
                'user_id' => $user->id,
                'from_wallet_id' => $fromWallet?->id,
                'currency_id' => $currencyId,
                'amount' => number_format($amount, 4, '.', ''),
                'exchange_rate' => $exchangeRate,
                'goal_added_amount' => $goalAddedAmount,
                'contribution_date' => $contribDate,
                'note' => $data['note'] ?? null,
                'version' => 1,
                'synced_at' => now(),
            ]);

            $wasCompleted = $lockedGoal->status === 'completed';
            $newCurrent = (float) $lockedGoal->current_amount + (float) $goalAddedAmount;
            $lockedGoal->current_amount = number_format($newCurrent, 4, '.', '');

            if ($newCurrent >= (float) $lockedGoal->target_amount && !$wasCompleted) {
                $lockedGoal->status = 'completed';
                $lockedGoal->completed_at = now();

                // Tạo thông báo chúc mừng đạt mục tiêu tiết kiệm (Song ngữ VI/EN)
                Notification::create([
                    'user_id' => $user->id,
                    'type' => 'savings_goal',
                    'title' => "Chúc mừng đạt mục tiêu: {$lockedGoal->name}",
                    'title_en' => "Savings Goal Reached: {$lockedGoal->name}",
                    'message' => sprintf('Bạn đã hoàn thành 100%% mục tiêu tiết kiệm "%s"!', $lockedGoal->name),
                    'message_en' => sprintf('Congratulations! You have reached 100%% of your "%s" savings goal!', $lockedGoal->name),
                    'reference_type' => 'savings_goal',
                    'reference_uuid' => $lockedGoal->uuid,
                    'is_read' => false,
                ]);
            }

            $lockedGoal->version = (int) $lockedGoal->version + 1;
            $lockedGoal->synced_at = now();
            $lockedGoal->save();

            return $contribution->load(['fromWallet', 'currency']);
        });
    }

    /**
     * Xóa mềm một lần đóng góp và hoàn lại số tiền vào ví nguồn (nếu có).
     */
    public function deleteContribution(SavingsContribution $contribution): void
    {
        DB::transaction(function () use ($contribution) {
            $goal = SavingsGoal::where('id', $contribution->savings_goal_id)->lockForUpdate()->firstOrFail();

            if ($contribution->from_wallet_id) {
                $wallet = Wallet::where('id', $contribution->from_wallet_id)->lockForUpdate()->first();
                if ($wallet) {
                    $wallet->current_balance = number_format((float) $wallet->current_balance + (float) $contribution->amount, 4, '.', '');
                    $wallet->version = (int) $wallet->version + 1;
                    $wallet->save();
                }
            }

            $newCurrent = max(0, (float) $goal->current_amount - (float) $contribution->goal_added_amount);
            $goal->current_amount = number_format($newCurrent, 4, '.', '');
            if ($newCurrent < (float) $goal->target_amount && $goal->status === 'completed') {
                $goal->status = 'in_progress';
                $goal->completed_at = null;
            }
            $goal->version = (int) $goal->version + 1;
            $goal->save();

            $contribution->delete();
        });
    }
}