<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Wallet;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\View\View;

class SystemReportController extends Controller
{
    /**
     * Trang #10: Thống kê hệ thống
     */
    public function index(Request $request): View
    {
        $year = $request->integer('year', (int) now()->year);
        $monthExpression = match (DB::connection()->getDriverName()) {
            'sqlite' => "CAST(strftime('%m', transaction_date) AS INTEGER)",
            'pgsql' => 'EXTRACT(MONTH FROM transaction_date)',
            default => 'MONTH(transaction_date)',
        };

        $monthlyRows = Transaction::whereYear('transaction_date', $year)
            ->select(
                DB::raw("{$monthExpression} as m"),
                'type',
                DB::raw('SUM(converted_amount) as total_amount'),
                DB::raw('COUNT(id) as tx_count')
            )
            ->groupBy('m', 'type')
            ->orderBy('m')
            ->get();

        $months = [];
        for ($m = 1; $m <= 12; $m++) {
            $inc = $monthlyRows->first(fn ($r) => (int) $r->m === $m && $r->type === 'income');
            $exp = $monthlyRows->first(fn ($r) => (int) $r->m === $m && $r->type === 'expense');
            $months[$m] = [
                'month' => $m,
                'income' => $inc ? (float) $inc->total_amount : 0,
                'expense' => $exp ? (float) $exp->total_amount : 0,
                'tx_count' => ($inc ? (int) $inc->tx_count : 0) + ($exp ? (int) $exp->tx_count : 0),
            ];
        }

        $walletsByCurrency = Wallet::join('currencies', 'wallets.currency_id', '=', 'currencies.id')
            ->select(
                'currencies.code',
                'currencies.name',
                'currencies.symbol',
                DB::raw('COUNT(wallets.id) as wallet_count'),
                DB::raw('SUM(wallets.current_balance) as total_balance')
            )
            ->groupBy('currencies.id', 'currencies.code', 'currencies.name', 'currencies.symbol')
            ->get();

        $topCategories = Transaction::whereYear('transactions.transaction_date', $year)
            ->join('categories', 'transactions.category_id', '=', 'categories.id')
            ->select(
                'categories.name',
                'categories.type',
                DB::raw('COUNT(transactions.id) as tx_count'),
                DB::raw('SUM(transactions.converted_amount) as total_amount')
            )
            ->groupBy('categories.id', 'categories.name', 'categories.type')
            ->orderByDesc('total_amount')
            ->limit(10)
            ->get();

        return view('admin.statistics.index', compact('year', 'months', 'walletsByCurrency', 'topCategories'));
    }
}
