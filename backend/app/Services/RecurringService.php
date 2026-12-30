<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\RecurringTransaction;
use App\Models\Transaction;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Dịch vụ quản lý Giao dịch định kỳ (Recurring Transactions).
 * Có cơ chế kiểm tra last_processed_date và next_due_date để chống tự động tạo giao dịch trùng lặp.
 */
class RecurringService
{
    public function __construct(private readonly TransactionService $transactionService)
    {
    }

    /**
     * Ghi nhận (thực thi) một kỳ giao dịch định kỳ đến hạn.
     * Chống trùng lặp: Nếu last_processed_date === next_due_date, hệ thống từ chối tạo lần 2 cho cùng kỳ đó.
     */
    public function processOccurrence(User $user, RecurringTransaction $recurring): Transaction
    {
        return DB::transaction(function () use ($user, $recurring) {
            $locked = RecurringTransaction::where('id', $recurring->id)
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (!$locked->is_active) {
                throw ValidationException::withMessages([
                    'recurring' => [__('messages.recurring.inactive')],
                ]);
            }

            $dueDate = Carbon::parse($locked->next_due_date)->startOfDay();

            if ($locked->last_processed_date && Carbon::parse($locked->last_processed_date)->startOfDay()->equalTo($dueDate)) {
                throw ValidationException::withMessages([
                    'recurring' => [__('messages.recurring.already_processed')],
                ]);
            }

            $transaction = $this->transactionService->createTransaction($user, [
                'wallet_id' => $locked->wallet_id,
                'category_id' => $locked->category_id,
                'type' => $locked->type,
                'amount' => $locked->amount,
                'transaction_date' => $dueDate->toDateTimeString(),
                'title' => $locked->title,
                'note' => $locked->note,
                'recurring_transaction_id' => $locked->id,
            ]);

            $locked->last_processed_date = $dueDate->toDateString();
            $nextDue = $this->calculateNextDueDate($dueDate, $locked->frequency, (int) $locked->interval_count);

            if ($locked->end_date && $nextDue->gt(Carbon::parse($locked->end_date)->endOfDay())) {
                $locked->is_active = false;
            } else {
                $locked->next_due_date = $nextDue->toDateString();
            }

            $locked->version = (int) $locked->version + 1;
            $locked->synced_at = now();
            $locked->save();

            return $transaction;
        });
    }

    /**
     * Quét các giao dịch định kỳ đã đến hạn của người dùng để tạo thông báo nhắc nhở
     * (hoặc tự động ghi nhận nếu auto_create_transaction = true) mà không bị trùng lặp.
     */
    public function checkDueForUser(User $user): array
    {
        $today = now()->toDateString();
        $dueItems = RecurringTransaction::where('user_id', $user->id)
            ->where('is_active', true)
            ->whereDate('next_due_date', '<=', $today)
            ->get();

        $processed = [];
        $notified = [];

        foreach ($dueItems as $item) {
            $dueDateStr = Carbon::parse($item->next_due_date)->toDateString();
            $lastStr = $item->last_processed_date ? Carbon::parse($item->last_processed_date)->toDateString() : null;

            if ($lastStr === $dueDateStr) {
                continue;
            }

            if ($item->auto_create_transaction) {
                $tx = $this->processOccurrence($user, $item);
                $processed[] = $tx->id;
            } else {
                // Kiểm tra đã tạo thông báo nhắc cho kỳ due_date này chưa
                $alreadyNotified = Notification::where('user_id', $user->id)
                    ->where('type', 'recurring_due')
                    ->where('reference_uuid', $item->uuid)
                    ->whereDate('created_at', $today)
                    ->exists();

                if (!$alreadyNotified) {
                    Notification::create([
                        'user_id' => $user->id,
                        'type' => 'recurring_due',
                        'title' => "Đến hạn giao dịch định kỳ: {$item->title}",
                        'title_en' => "Recurring Transaction Due: {$item->title}",
                        'message' => sprintf('Khoản "%s" đến hạn ngày %s. Hãy xác nhận ghi nhận giao dịch.', $item->title, $dueDateStr),
                        'message_en' => sprintf('"%s" is due on %s. Please confirm to record this transaction.', $item->title, $dueDateStr),
                        'reference_type' => 'recurring_transaction',
                        'reference_uuid' => $item->uuid,
                        'is_read' => false,
                    ]);
                    $notified[] = $item->id;
                }
            }
        }

        return [
            'auto_recorded_transaction_ids' => $processed,
            'notified_recurring_ids' => $notified,
        ];
    }

    public function calculateNextDueDate(Carbon $fromDate, string $frequency, int $interval = 1): Carbon
    {
        $interval = max(1, $interval);
        $next = $fromDate->copy();

        return match ($frequency) {
            'daily' => $next->addDays($interval),
            'weekly' => $next->addWeeks($interval),
            'monthly' => $next->addMonthsNoOverflow($interval),
            'yearly' => $next->addYearsNoOverflow($interval),
            default => $next->addMonthsNoOverflow(1),
        };
    }
}