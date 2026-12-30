<?php

namespace App\Services;

use App\Models\Budget;
use App\Models\Notification;
use App\Models\Transaction;
use Carbon\Carbon;

/**
 * Dịch vụ đồng bộ số tiền đã chi (spent_amount) vào Ngân sách tháng & Ngân sách danh mục,
 * đồng thời kích hoạt thông báo khi chạm ngưỡng cảnh báo (80%) hoặc vượt 100% ngân sách.
 */
class BudgetService
{
    public function recalculateForUserAndMonth(int $userId, int $month, int $year): void
    {
        $budgets = Budget::with('budgetCategories.category')
            ->where('user_id', $userId)
            ->where('month', $month)
            ->where('year', $year)
            ->get();

        if ($budgets->isEmpty()) {
            return;
        }

        foreach ($budgets as $budget) {
            $txQuery = Transaction::where('user_id', $userId)
                ->where('type', 'expense')
                ->whereYear('transaction_date', $year)
                ->whereMonth('transaction_date', $month);

            if ($budget->wallet_id) {
                $txQuery->where('wallet_id', $budget->wallet_id);
            }

            // Tính tổng đã chi quy đổi theo tiền tệ chính / tiền tệ ngân sách
            $totalSpent = (float) (clone $txQuery)->sum('converted_amount');
            $budget->spent_amount = number_format($totalSpent, 4, '.', '');

            $limit = (float) $budget->total_limit;
            $percent = $limit > 0 ? ($totalSpent / $limit) * 100 : 0;

            // Cảnh báo vượt 100% ngân sách tổng
            if ($percent >= 100 && !$budget->is_exceeded_notified) {
                $budget->is_exceeded_notified = true;
                $this->createBudgetNotification(
                    $userId,
                    'budget_exceeded',
                    "Vượt ngân sách: {$budget->name}",
                    "Budget Exceeded: {$budget->name}",
                    sprintf('Bạn đã chi %s%% hạn mức của "%s".', number_format($percent, 1), $budget->name),
                    sprintf('You have spent %s%% of your "%s" budget limit.', number_format($percent, 1), $budget->name),
                    $budget->uuid
                );
            } elseif ($percent >= (float) $budget->warning_threshold && $percent < 100 && !$budget->is_warning_notified) {
                // Cảnh báo chạm ngưỡng gần vượt (mặc định 80%)
                $budget->is_warning_notified = true;
                $this->createBudgetNotification(
                    $userId,
                    'budget_warning',
                    "Cảnh báo gần vượt ngân sách: {$budget->name}",
                    "Budget Warning: {$budget->name}",
                    sprintf('Bạn đã sử dụng %s%% hạn mức của "%s".', number_format($percent, 1), $budget->name),
                    sprintf('You have used %s%% of your "%s" budget limit.', number_format($percent, 1), $budget->name),
                    $budget->uuid
                );
            }

            $budget->save();

            // Cập nhật từng danh mục con trong ngân sách
            foreach ($budget->budgetCategories as $bCat) {
                $catSpent = (float) (clone $txQuery)
                    ->where('category_id', $bCat->category_id)
                    ->sum('converted_amount');

                $bCat->spent_amount = number_format($catSpent, 4, '.', '');
                $catLimit = (float) $bCat->limit_amount;
                $catPercent = $catLimit > 0 ? ($catSpent / $catLimit) * 100 : 0;
                $catName = $bCat->category?->name ?? 'Danh mục';
                $catNameEn = $bCat->category?->name_en ?? $catName;

                if ($catPercent >= 100 && !$bCat->is_exceeded_notified) {
                    $bCat->is_exceeded_notified = true;
                    $this->createBudgetNotification(
                        $userId,
                        'budget_exceeded',
                        "Vượt hạn mức danh mục: {$catName}",
                        "Category Budget Exceeded: {$catNameEn}",
                        sprintf('Chi tiêu danh mục "%s" đã đạt %s%% hạn mức.', $catName, number_format($catPercent, 1)),
                        sprintf('Spending in "%s" reached %s%% of its limit.', $catNameEn, number_format($catPercent, 1)),
                        $budget->uuid
                    );
                } elseif ($catPercent >= (float) $bCat->warning_threshold && $catPercent < 100 && !$bCat->is_warning_notified) {
                    $bCat->is_warning_notified = true;
                    $this->createBudgetNotification(
                        $userId,
                        'budget_warning',
                        "Gần vượt hạn mức danh mục: {$catName}",
                        "Category Budget Warning: {$catNameEn}",
                        sprintf('Chi tiêu danh mục "%s" đã đạt %s%% hạn mức.', $catName, number_format($catPercent, 1)),
                        sprintf('Spending in "%s" reached %s%% of its limit.', $catNameEn, number_format($catPercent, 1)),
                        $budget->uuid
                    );
                }

                $bCat->save();
            }
        }
    }

    public function recalculateForDate(int $userId, string|\DateTimeInterface $date): void
    {
        $carbon = Carbon::parse($date);
        $this->recalculateForUserAndMonth($userId, (int) $carbon->month, (int) $carbon->year);
    }

    private function createBudgetNotification(
        int $userId,
        string $type,
        string $titleVi,
        string $titleEn,
        string $msgVi,
        string $msgEn,
        string $budgetUuid
    ): void {
        Notification::create([
            'user_id' => $userId,
            'type' => $type,
            'title' => $titleVi,
            'title_en' => $titleEn,
            'message' => $msgVi,
            'message_en' => $msgEn,
            'reference_type' => 'budget',
            'reference_uuid' => $budgetUuid,
            'is_read' => false,
        ]);
    }
}