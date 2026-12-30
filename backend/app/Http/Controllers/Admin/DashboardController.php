<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminLog;
use App\Models\Category;
use App\Models\Currency;
use App\Models\Transaction;
use App\Models\User;
use App\Models\Wallet;
use App\Services\AiInsightService;
use Illuminate\Support\Facades\DB;
use Illuminate\View\View;

class DashboardController extends Controller
{
    public function __construct(private readonly AiInsightService $aiInsightService) {}

    /**
     * Trang #2: Dashboard Tổng quan Hệ thống (Kết nối MySQL thật + Biểu đồ Chart.js)
     */
    public function index(): View
    {
        $totalUsers = User::count();
        $activeUsers = User::where('is_active', true)->count();
        $totalWallets = Wallet::count();
        $totalTransactions = Transaction::count();
        $totalCategories = Category::where('is_system', true)->count();
        $totalCurrencies = Currency::where('is_active', true)->count();

        $totalIncomeVnd = (float) Transaction::where('type', 'income')->sum('converted_amount');
        $totalExpenseVnd = (float) Transaction::where('type', 'expense')->sum('converted_amount');

        $monthExpression = match (DB::connection()->getDriverName()) {
            'sqlite' => "strftime('%Y-%m', transaction_date)",
            'pgsql' => "TO_CHAR(transaction_date, 'YYYY-MM')",
            default => "DATE_FORMAT(transaction_date, '%Y-%m')",
        };

        // Thống kê lưu lượng thu/chi theo 6 tháng gần nhất cho biểu đồ Chart.js
        $monthlyStats = Transaction::select(
            DB::raw("{$monthExpression} as ym"),
            'type',
            DB::raw('SUM(converted_amount) as total')
        )
            ->groupBy('ym', 'type')
            ->orderBy('ym')
            ->get();

        $labels = [];
        $incomeData = [];
        $expenseData = [];

        for ($i = 5; $i >= 0; $i--) {
            $m = now()->subMonths($i)->format('Y-m');
            $labels[] = now()->subMonths($i)->format('m/Y');
            $inc = $monthlyStats->first(fn ($r) => $r->ym === $m && $r->type === 'income');
            $exp = $monthlyStats->first(fn ($r) => $r->ym === $m && $r->type === 'expense');
            $incomeData[] = $inc ? round((float) $inc->total) : 0;
            $expenseData[] = $exp ? round((float) $exp->total) : 0;
        }

        // Cơ cấu giao dịch theo danh mục cho biểu đồ tròn Chart.js
        $categoryChart = Transaction::where('transactions.type', 'expense')
            ->join('categories', 'transactions.category_id', '=', 'categories.id')
            ->select('categories.name', 'categories.color', DB::raw('SUM(transactions.converted_amount) as total'))
            ->groupBy('categories.id', 'categories.name', 'categories.color')
            ->orderByDesc('total')
            ->limit(6)
            ->get();

        $recentTransactions = Transaction::with(['user', 'wallet.currency', 'category'])
            ->orderByDesc('transaction_date')
            ->limit(8)
            ->get();

        $recentAdminLogs = AdminLog::with(['admin', 'targetUser'])
            ->orderByDesc('created_at')
            ->limit(6)
            ->get();

        $aiInsights = $this->aiInsightService->buildAdminSystemInsights();

        return view('admin.dashboard', compact(
            'totalUsers',
            'activeUsers',
            'totalWallets',
            'totalTransactions',
            'totalCategories',
            'totalCurrencies',
            'totalIncomeVnd',
            'totalExpenseVnd',
            'labels',
            'incomeData',
            'expenseData',
            'categoryChart',
            'recentTransactions',
            'recentAdminLogs',
            'aiInsights'
        ));
    }
}
