<?php

namespace App\Services;

use App\Models\Transaction;
use App\Models\User;
use App\Models\Wallet;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Dịch vụ Thống kê và Báo cáo tài chính từ dữ liệu thật trong Database MySQL.
 * Phục vụ:
 *  - Tổng thu nhập, Tổng chi tiêu, Tổng tài sản ròng, Số dư từng ví
 *  - Thống kê theo Ngày, Tuần, Tháng, Năm
 *  - Thống kê theo Danh mục (Biểu đồ Tròn - Pie Chart)
 *  - Xu hướng & So sánh Thu - Chi (Biểu đồ Cột - Bar Chart & Biểu đồ Đường - Line Chart)
 *  - Dữ liệu chi tiết để Xuất Báo cáo PDF theo tháng
 */
class ReportService
{
    public function __construct(private readonly WalletService $walletService)
    {
    }

    /**
     * Báo cáo tổng quan & biểu đồ theo khoảng thời gian (daily, weekly, monthly, yearly).
     */
    public function getOverviewReport(User $user, array $filters = []): array
    {
        $period = $filters['period'] ?? 'monthly'; // daily, weekly, monthly, yearly
        $year = (int) ($filters['year'] ?? now()->year);
        $month = (int) ($filters['month'] ?? now()->month);
        $walletId = $filters['wallet_id'] ?? null;

        [$startDate, $endDate] = $this->resolveDateRange($period, $year, $month, $filters);

        $baseQuery = Transaction::where('transactions.user_id', $user->id)
            ->whereBetween('transactions.transaction_date', [$startDate, $endDate]);

        if ($walletId) {
            $baseQuery->where('transactions.wallet_id', (int) $walletId);
        }

        // 1. Tổng thu nhập & Tổng chi tiêu (tính từ converted_amount đã chốt tỷ giá lịch sử)
        $totalIncome = (float) (clone $baseQuery)->where('transactions.type', 'income')->sum('transactions.converted_amount');
        $totalExpense = (float) (clone $baseQuery)->where('transactions.type', 'expense')->sum('transactions.converted_amount');

        // 2. Tổng tài sản hiện tại & Số dư từng ví
        $netWorthData = $this->walletService->calculateTotalNetWorth($user);
        $wallets = Wallet::with('currency')
            ->where('user_id', $user->id)
            ->where('is_active', true)
            ->orderBy('id')
            ->get()
            ->map(fn (Wallet $w) => [
                'id' => $w->id,
                'uuid' => $w->uuid,
                'name' => $w->name,
                'type' => $w->type,
                'current_balance' => (string) $w->current_balance,
                'currency_code' => $w->currency->code,
                'currency_symbol' => $w->currency->symbol,
                'color' => $w->color,
            ]);

        // 3. Thống kê theo Danh mục (Pie Chart - Biểu đồ tròn cho Chi tiêu & Thu nhập)
        $isEnglish = app()->getLocale() === 'en';
        $categoryRows = (clone $baseQuery)
            ->join('categories', 'transactions.category_id', '=', 'categories.id')
            ->select(
                'categories.id as category_id',
                'categories.name as name_vi',
                'categories.name_en as name_en',
                'categories.icon',
                'categories.color',
                'transactions.type',
                DB::raw('SUM(transactions.converted_amount) as total_amount'),
                DB::raw('COUNT(transactions.id) as transaction_count')
            )
            ->groupBy('categories.id', 'categories.name', 'categories.name_en', 'categories.icon', 'categories.color', 'transactions.type')
            ->orderByDesc('total_amount')
            ->get();

        $expenseByCategory = [];
        $incomeByCategory = [];

        foreach ($categoryRows as $row) {
            $amount = (float) $row->total_amount;
            $item = [
                'category_id' => $row->category_id,
                'name' => ($isEnglish && $row->name_en) ? $row->name_en : $row->name_vi,
                'icon' => $row->icon,
                'color' => $row->color,
                'total_amount' => number_format($amount, 4, '.', ''),
                'transaction_count' => (int) $row->transaction_count,
                'percentage' => $row->type === 'expense'
                    ? ($totalExpense > 0 ? round(($amount / $totalExpense) * 100, 2) : 0)
                    : ($totalIncome > 0 ? round(($amount / $totalIncome) * 100, 2) : 0),
            ];

            if ($row->type === 'expense') {
                $expenseByCategory[] = $item;
            } else {
                $incomeByCategory[] = $item;
            }
        }

        // 4. Chuỗi thời gian (Time Series) phục vụ Biểu đồ Cột (Bar Chart) và Biểu đồ Đường (Line Chart)
        $timeSeries = $this->buildTimeSeries($user->id, $period, $startDate, $endDate, $walletId);

        return [
            'period' => $period,
            'date_range' => [
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
            ],
            'summary' => [
                'total_income' => number_format($totalIncome, 4, '.', ''),
                'total_expense' => number_format($totalExpense, 4, '.', ''),
                'net_cashflow' => number_format($totalIncome - $totalExpense, 4, '.', ''),
                'total_net_worth' => $netWorthData['total_net_worth'],
                'primary_currency_code' => $netWorthData['primary_currency_code'],
                'primary_currency_symbol' => $netWorthData['primary_currency_symbol'],
            ],
            'wallets' => $wallets,
            'charts' => [
                'pie_expense_by_category' => $expenseByCategory,
                'pie_income_by_category' => $incomeByCategory,
                'bar_and_line_series' => $timeSeries,
            ],
        ];
    }

    private function resolveDateRange(string $period, int $year, int $month, array $filters): array
    {
        if (!empty($filters['start_date']) && !empty($filters['end_date'])) {
            return [
                Carbon::parse($filters['start_date'])->startOfDay(),
                Carbon::parse($filters['end_date'])->endOfDay(),
            ];
        }

        return match ($period) {
            'daily' => [
                Carbon::parse($filters['date'] ?? now())->startOfDay(),
                Carbon::parse($filters['date'] ?? now())->endOfDay(),
            ],
            'weekly' => [
                Carbon::parse($filters['date'] ?? now())->startOfWeek(),
                Carbon::parse($filters['date'] ?? now())->endOfWeek(),
            ],
            'yearly' => [
                Carbon::create($year, 1, 1)->startOfYear(),
                Carbon::create($year, 12, 31)->endOfYear(),
            ],
            default => [
                Carbon::create($year, $month, 1)->startOfMonth(),
                Carbon::create($year, $month, 1)->endOfMonth(),
            ],
        };
    }

    private function buildTimeSeries(int $userId, string $period, Carbon $startDate, Carbon $endDate, ?int $walletId): array
    {
        $query = Transaction::where('user_id', $userId)
            ->whereBetween('transaction_date', [$startDate, $endDate]);

        if ($walletId) {
            $query->where('wallet_id', $walletId);
        }

        if ($period === 'yearly') {
            $rows = $query->select(
                DB::raw('MONTH(transaction_date) as bucket'),
                'type',
                DB::raw('SUM(converted_amount) as total')
            )
                ->groupBy('bucket', 'type')
                ->orderBy('bucket')
                ->get();

            $series = [];
            for ($m = 1; $m <= 12; $m++) {
                $series[$m] = [
                    'label' => sprintf('T%d', $m),
                    'income' => '0.0000',
                    'expense' => '0.0000',
                    'net' => '0.0000',
                ];
            }

            foreach ($rows as $r) {
                $b = (int) $r->bucket;
                $series[$b][$r->type] = number_format((float) $r->total, 4, '.', '');
            }

            foreach ($series as $m => $val) {
                $series[$m]['net'] = number_format((float) $val['income'] - (float) $val['expense'], 4, '.', '');
            }

            return array_values($series);
        }

        // Thống kê theo từng ngày trong khoảng startDate -> endDate
        $rows = $query->select(
            DB::raw('DATE(transaction_date) as bucket'),
            'type',
            DB::raw('SUM(converted_amount) as total')
        )
            ->groupBy('bucket', 'type')
            ->orderBy('bucket')
            ->get();

        $map = [];
        foreach ($rows as $r) {
            $d = (string) $r->bucket;
            if (!isset($map[$d])) {
                $map[$d] = ['income' => 0.0, 'expense' => 0.0];
            }
            $map[$d][$r->type] = (float) $r->total;
        }

        $series = [];
        $cursor = $startDate->copy()->startOfDay();
        $limitDays = min($cursor->diffInDays($endDate) + 1, 62);

        for ($i = 0; $i < $limitDays; $i++) {
            $dStr = $cursor->toDateString();
            $inc = $map[$dStr]['income'] ?? 0.0;
            $exp = $map[$dStr]['expense'] ?? 0.0;
            $series[] = [
                'date' => $dStr,
                'label' => $cursor->format('d/m'),
                'income' => number_format($inc, 4, '.', ''),
                'expense' => number_format($exp, 4, '.', ''),
                'net' => number_format($inc - $exp, 4, '.', ''),
            ];
            $cursor->addDay();
        }

        return $series;
    }
}