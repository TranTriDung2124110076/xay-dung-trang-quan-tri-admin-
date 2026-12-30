<?php

namespace App\Services;

use App\Models\Budget;
use App\Models\SavingsGoal;
use App\Models\Transaction;
use App\Models\User;
use App\Models\Wallet;
use App\Models\WalletTransfer;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Dịch vụ Phân tích Tài chính Thông minh (AI Financial Copilot)
 * Tính toán 100% từ dữ liệu thực tế trong cơ sở dữ liệu MySQL (không dữ liệu giả).
 */
class AiInsightService
{
    public function __construct(private readonly CurrencyService $currencyService)
    {
    }

    /**
     * Phân tích toàn diện sức khỏe tài chính cá nhân cho Trang Người dùng.
     */
    public function buildUserInsights(User $user): array
    {
        $user->loadMissing('primaryCurrency');
        $primaryCurrency = $user->primaryCurrency;
        $primaryCode = $primaryCurrency?->code ?? 'VND';
        $primarySymbol = $primaryCurrency?->symbol ?? '₫';

        // 1. Tổng tài sản quy đổi từ các ví đang hoạt động
        $wallets = Wallet::with('currency')
            ->where('user_id', $user->id)
            ->where('is_active', true)
            ->get();

        $totalNetWorth = 0.0;
        foreach ($wallets as $w) {
            if (!$w->is_included_in_total) {
                continue;
            }
            $conv = $this->currencyService->convert(
                (float) $w->current_balance,
                $w->currency_id,
                $user->primary_currency_id
            );
            $totalNetWorth += (float) $conv['converted_amount'];
        }

        // 2. Xác định tháng phân tích (ưu tiên tháng hiện tại; nếu chưa có giao dịch thì lấy tháng gần nhất có dữ liệu)
        $now = Carbon::now();
        $targetMonth = $now->month;
        $targetYear = $now->year;

        $currentMonthCount = Transaction::where('user_id', $user->id)
            ->whereYear('transaction_date', $targetYear)
            ->whereMonth('transaction_date', $targetMonth)
            ->count();

        $isFallbackMonth = false;
        if ($currentMonthCount === 0) {
            $latestTx = Transaction::where('user_id', $user->id)
                ->orderByDesc('transaction_date')
                ->first();
            if ($latestTx && $latestTx->transaction_date) {
                $dt = Carbon::parse($latestTx->transaction_date);
                $targetMonth = $dt->month;
                $targetYear = $dt->year;
                $isFallbackMonth = true;
            }
        }

        $monthQuery = Transaction::where('user_id', $user->id)
            ->whereYear('transaction_date', $targetYear)
            ->whereMonth('transaction_date', $targetMonth);

        $totalIncome = (float) (clone $monthQuery)->where('type', 'income')->sum('converted_amount');
        $totalExpense = (float) (clone $monthQuery)->where('type', 'expense')->sum('converted_amount');
        $txCount = (clone $monthQuery)->count();

        // 3. Danh mục chi tiêu lớn nhất
        $topCategoryRow = Transaction::select('categories.name', 'categories.name_en', 'categories.color', DB::raw('SUM(transactions.converted_amount) as total'))
            ->join('categories', 'categories.id', '=', 'transactions.category_id')
            ->where('transactions.user_id', $user->id)
            ->where('transactions.type', 'expense')
            ->whereYear('transactions.transaction_date', $targetYear)
            ->whereMonth('transactions.transaction_date', $targetMonth)
            ->groupBy('categories.id', 'categories.name', 'categories.name_en', 'categories.color')
            ->orderByDesc('total')
            ->first();

        $topCategoryShare = ($totalExpense > 0 && $topCategoryRow)
            ? round(((float) $topCategoryRow->total / $totalExpense) * 100, 1)
            : 0.0;

        // 4. Ngân sách & Mục tiêu tiết kiệm
        $budgets = Budget::where('user_id', $user->id)->get();
        $exceededBudgets = 0;
        $warningBudgets = 0;
        foreach ($budgets as $b) {
            $spent = (float) Transaction::where('user_id', $user->id)
                ->where('type', 'expense')
                ->whereBetween('transaction_date', [$b->start_date . ' 00:00:00', $b->end_date . ' 23:59:59'])
                ->sum('converted_amount');
            $pct = (float) $b->total_limit > 0 ? ($spent / (float) $b->total_limit) * 100 : 0;
            if ($pct >= 100) {
                $exceededBudgets++;
            } elseif ($pct >= (float) $b->warning_threshold) {
                $warningBudgets++;
            }
        }

        $activeGoals = SavingsGoal::where('user_id', $user->id)
            ->whereIn('status', ['in_progress', 'active'])
            ->get();
        $totalGoalRemaining = (float) $activeGoals->sum(fn ($g) => max(0, (float) $g->target_amount - (float) $g->current_amount));

        // 5. Tính Điểm Sức khỏe Tài chính (AI Health Score 0 - 100)
        $savingsRate = $totalIncome > 0 ? (($totalIncome - $totalExpense) / $totalIncome) * 100 : ($totalExpense === 0.0 ? 50 : 0);
        $score = 60;
        if ($savingsRate >= 30) {
            $score += 22;
        } elseif ($savingsRate >= 15) {
            $score += 14;
        } elseif ($savingsRate > 0) {
            $score += 6;
        } else {
            $score -= 15;
        }
        if ($totalNetWorth > 0) {
            $score += 10;
        }
        if ($exceededBudgets > 0) {
            $score -= min(20, $exceededBudgets * 10);
        } elseif ($budgets->count() > 0) {
            $score += 8;
        }
        $score = max(15, min(99, (int) round($score)));

        $grade = match (true) {
            $score >= 85 => 'Xuất sắc',
            $score >= 70 => 'Tốt',
            $score >= 50 => 'Ổn định',
            default => 'Cần tối ưu',
        };

        // 6. Dự báo chi tiêu cuối tháng
        $daysInMonth = Carbon::create($targetYear, $targetMonth, 1)->daysInMonth;
        $elapsedDays = ($targetYear === $now->year && $targetMonth === $now->month)
            ? max(1, $now->day)
            : $daysInMonth;
        $projectedExpense = $elapsedDays > 0 ? ($totalExpense / $elapsedDays) * $daysInMonth : $totalExpense;

        // 7. Tạo danh sách nhận định AI thực tế
        $insights = [];

        if ($totalIncome > 0) {
            $rateRounded = round($savingsRate, 1);
            $insights[] = [
                'type' => $rateRounded >= 20 ? 'positive' : ($rateRounded >= 0 ? 'info' : 'warning'),
                'icon' => $rateRounded >= 20 ? 'trending-up' : 'alert-circle-outline',
                'title' => "Tỷ lệ tiết kiệm tháng {$targetMonth}/{$targetYear}: {$rateRounded}%",
                'detail' => $rateRounded >= 20
                    ? "Dòng tiền dương rất tốt! Bạn đang giữ lại được {$rateRounded}% thu nhập sau chi tiêu."
                    : "Thu nhập đang thấp hơn hoặc sát mức chi tiêu. Nên ưu tiên cắt giảm khoản không thiết yếu.",
            ];
        }

        if ($topCategoryRow) {
            $topFmt = number_format((float) $topCategoryRow->total, 0, ',', '.') . ' ' . $primarySymbol;
            $insights[] = [
                'type' => $topCategoryShare > 45 ? 'warning' : 'info',
                'icon' => 'chart-donut',
                'title' => "Danh mục chi nhiều nhất: {$topCategoryRow->name} ({$topCategoryShare}%)",
                'detail' => "Tổng chi cho {$topCategoryRow->name} đạt {$topFmt} trong tháng {$targetMonth}/{$targetYear}.",
            ];
        }

        if ($exceededBudgets > 0 || $warningBudgets > 0) {
            $insights[] = [
                'type' => 'warning',
                'icon' => 'shield-alert-outline',
                'title' => "Cảnh báo ngân sách: {$exceededBudgets} vượt trần, {$warningBudgets} gần chạm trần",
                'detail' => 'AI khuyến nghị xem lại các danh mục chi tiêu cao và điều chỉnh kế hoạch chi cuối tháng.',
            ];
        } elseif ($activeGoals->count() > 0) {
            $goalFmt = number_format($totalGoalRemaining, 0, ',', '.') . ' ' . $primarySymbol;
            $insights[] = [
                'type' => 'positive',
                'icon' => 'piggy-bank-outline',
                'title' => "Mục tiêu tiết kiệm đang mở: {$activeGoals->count()} mục tiêu",
                'detail' => "Bạn còn cần tích lũy thêm {$goalFmt} để hoàn thành toàn bộ mục tiêu hiện tại.",
            ];
        }

        $decimals = in_array($primaryCode, ['VND', 'JPY', 'KRW'], true) ? 0 : 2;

        return [
            'health_score' => $score,
            'health_grade' => $grade,
            'period_label' => "Tháng {$targetMonth}/{$targetYear}" . ($isFallbackMonth ? ' (kỳ gần nhất)' : ''),
            'savings_rate' => round($savingsRate, 1),
            'total_net_worth' => round($totalNetWorth, $decimals),
            'total_income' => round($totalIncome, $decimals),
            'total_expense' => round($totalExpense, $decimals),
            'projected_month_expense' => round($projectedExpense, $decimals),
            'transaction_count' => $txCount,
            'wallets_count' => $wallets->count(),
            'primary_currency_code' => $primaryCode,
            'primary_currency_symbol' => $primarySymbol,
            'top_category' => $topCategoryRow ? [
                'name' => $topCategoryRow->name,
                'total' => round((float) $topCategoryRow->total, 2),
                'share_percent' => $topCategoryShare,
            ] : null,
            'insights' => $insights,
            'generated_at' => now()->toIso8601String(),
        ];
    }

    /**
     * Trả lời câu hỏi tự nhiên của người dùng dựa 100% trên dữ liệu MySQL thực tế.
     */
    public function answerUserQuestion(User $user, string $question): array
    {
        $data = $this->buildUserInsights($user);
        $q = mb_strtolower(trim($question));
        $sym = $data['primary_currency_symbol'];
        $fmt = fn (float $v) => number_format($v, 0, ',', '.') . ' ' . $sym;

        if (
            str_contains($q, 'nên chuyển')
            || str_contains($q, 'không nên chuyển')
            || str_contains($q, 'dòng tiền')
            || str_contains($q, 'lừa đảo')
            || str_contains($q, 'scam')
            || str_contains($q, 'chuyển khoản')
        ) {
            $wallets = Wallet::with('currency')
                ->where('user_id', $user->id)
                ->where('is_active', true)
                ->get();

            $recentTransfers = WalletTransfer::with(['fromWallet.currency', 'toWallet.currency'])
                ->where('user_id', $user->id)
                ->where('transfer_date', '>=', now()->subDays(30))
                ->orderByDesc('transfer_date')
                ->get();

            $surplus = (float) $data['total_income'] - (float) $data['total_expense'];
            $shouldLines = [];
            $avoidLines = [];

            if ($surplus > 0) {
                $shouldLines[] = "Có dòng tiền dương khoảng **{$fmt($surplus)}** trong kỳ phân tích.";
                $shouldLines[] = 'Nên ưu tiên trích một phần dòng tiền dương vào mục tiết kiệm hoặc quỹ dự phòng, thay vì để không sử dụng.';
            } else {
                $avoidLines[] = 'Không nên chủ động chuyển thêm tiền khi thu nhập không còn bù đắp chi tiêu trong kỳ.';
            }

            $largestWallet = $wallets->sortByDesc(fn ($wallet) => (float) $wallet->current_balance)->first();
            if ($largestWallet) {
                $largestBalance = number_format((float) $largestWallet->current_balance, 0, ',', '.')
                    . ' ' . ($largestWallet->currency?->symbol ?? '₫');
                $shouldLines[] = "Ví **{$largestWallet->name}** hiện có số dư cao nhất ({$largestBalance}); có thể cân nhắc chuyển sang quỹ tiết kiệm nếu là ví của chính bạn.";
            }

            if ($recentTransfers->isNotEmpty()) {
                $totalFee = (float) $recentTransfers->sum('transfer_fee');
                $shouldLines[] = "Trong 30 ngày qua có **{$recentTransfers->count()}** lần chuyển giữa các ví; đây là chuyển tiền nội bộ nên không làm tăng thu nhập hay chi tiêu.";
                if ($totalFee > 0) {
                    $avoidLines[] = "Bạn đã mất phí khoảng **{$fmt($totalFee)}** khi chuyển nội bộ trong 30 ngày qua. Hạn chế chuyển qua lại để tránh phí và chênh lệch tỷ giá.";
                }
            } else {
                $avoidLines[] = 'Chưa có lịch sử chuyển ví trong 30 ngày qua; không nên chuyển nếu mục đích chưa rõ hoặc chỉ là lời rủ rê từ người lạ.';
            }

            $avoidLines[] = 'Không nên chuyển tiền khi người nhận yêu cầu chia sẻ OTP, mật khẩu, mã xác thực, tải ứng dụng điều khiển điện thoại hoặc ép nhanh trong 1-2 phút.';
            $avoidLines[] = 'Không nên chuyển toàn bộ số dư, chuyển sang tài khoản mới chưa xác minh hoặc chuyển khi không thể xác nhận danh tính người nhận.';

            $answer = "Phân tích dòng tiền của bạn trong {$data['period_label']}:\n\n"
                . "**NÊN CHUYỂN**\n"
                . '• ' . implode("\n• ", array_slice(array_values(array_unique($shouldLines)), 0, 4))
                . "\n\n**KHÔNG NÊN CHUYỂN**\n"
                . '• ' . implode("\n• ", array_slice(array_values(array_unique($avoidLines)), 0, 5))
                . "\n\n**Lưu ý phòng lừa đảo:** SmartExpense hiện chỉ hỗ trợ chuyển giữa ví thuộc chính tài khoản của bạn. Nếu là giao dịch ngoài hệ thống hoặc người lạ yêu cầu chuyển, hãy dừng lại, xác minh trực tiếp và không cung cấp OTP/mã xác thực.";
        } elseif (str_contains($q, 'nhiều nhất') || str_contains($q, 'danh mục') || str_contains($q, 'category')) {
            if ($data['top_category']) {
                $tc = $data['top_category'];
                $answer = "Trong {$data['period_label']}, bạn chi nhiều nhất cho danh mục **{$tc['name']}** với tổng số tiền **{$fmt($tc['total'])}** (chiếm **{$tc['share_percent']}%** tổng chi tiêu).";
            } else {
                $answer = "Hiện chưa có giao dịch chi tiêu nào trong {$data['period_label']} để phân tích danh mục lớn nhất.";
            }
        } elseif (str_contains($q, 'ví') || str_contains($q, 'số dư') || str_contains($q, 'tài sản') || str_contains($q, 'wallet')) {
            $wallets = Wallet::with('currency')
                ->where('user_id', $user->id)
                ->where('is_active', true)
                ->get();
            $lines = $wallets->map(fn ($w) => "• {$w->name}: " . number_format((float) $w->current_balance, 0, ',', '.') . ' ' . ($w->currency?->symbol ?? '₫'))->implode("\n");
            $answer = "Bạn đang có **{$data['wallets_count']} ví** hoạt động với tổng tài sản ròng quy đổi là **{$fmt($data['total_net_worth'])}**:\n{$lines}";
        } elseif (str_contains($q, 'tiết kiệm') || str_contains($q, 'mục tiêu') || str_contains($q, 'saving')) {
            $goals = SavingsGoal::where('user_id', $user->id)->whereIn('status', ['in_progress', 'active'])->get();
            if ($goals->isEmpty()) {
                $answer = "Bạn chưa có mục tiêu tiết kiệm nào đang mở. Với tỷ lệ tiết kiệm hiện tại ({$data['savings_rate']}%), bạn nên tạo một quỹ dự phòng 3-6 tháng chi tiêu.";
            } else {
                $first = $goals->first();
                $remain = max(0, (float) $first->target_amount - (float) $first->current_amount);
                $monthsLeft = max(1, Carbon::now()->diffInMonths(Carbon::parse($first->deadline_date), false));
                $perMonth = ceil($remain / $monthsLeft);
                $answer = "Mục tiêu **{$first->name}** còn thiếu **{$fmt($remain)}** (hạn {$first->deadline_date}). Để đạt đúng hạn, AI khuyến nghị bạn trích đều khoảng **{$fmt($perMonth)}/tháng**.";
            }
        } elseif (str_contains($q, 'dự báo') || str_contains($q, 'cuối tháng') || str_contains($q, 'forecast')) {
            $answer = "Dựa trên tốc độ chi tiêu hiện tại ({$fmt($data['total_expense'])} trong {$data['period_label']}), AI dự báo tổng chi cả tháng sẽ vào khoảng **{$fmt($data['projected_month_expense'])}**. Tổng thu hiện tại là **{$fmt($data['total_income'])}**.";
        } else {
            $answer = "Điểm sức khỏe tài chính AI của bạn đạt **{$data['health_score']}/100 ({$data['health_grade']})** trong {$data['period_label']}.\n• Tổng tài sản: **{$fmt($data['total_net_worth'])}**\n• Thu nhập: **+{$fmt($data['total_income'])}** | Chi tiêu: **-{$fmt($data['total_expense'])}**\n• Tỷ lệ tiết kiệm: **{$data['savings_rate']}%**.";
        }

        return [
            'question' => $question,
            'answer' => $answer,
            'health_score' => $data['health_score'],
            'answered_at' => now()->toIso8601String(),
        ];
    }

    /**
     * Phân tích AI tổng thể hệ thống cho Trang Quản trị Admin (/admin/dashboard).
     */
    public function buildAdminSystemInsights(): array
    {
        $totalUsers = User::count();
        $activeUsers = User::where('is_active', true)->count();
        $lockedUsers = User::where('is_active', false)->count();
        $totalTx = Transaction::count();
        $txToday = Transaction::whereDate('created_at', today())->count();
        $totalVolumeVnd = (float) Transaction::sum('converted_amount');

        $topCat = Transaction::select('categories.name', DB::raw('COUNT(*) as cnt'), DB::raw('SUM(transactions.converted_amount) as total'))
            ->join('categories', 'categories.id', '=', 'transactions.category_id')
            ->where('transactions.type', 'expense')
            ->groupBy('categories.id', 'categories.name')
            ->orderByDesc('total')
            ->first();

        $activeRate = $totalUsers > 0 ? round(($activeUsers / $totalUsers) * 100, 1) : 100;

        $signals = [
            [
                'badge' => 'Sức khỏe người dùng',
                'tone' => $lockedUsers > 0 ? 'warning' : 'success',
                'text' => "{$activeRate}% tài khoản người dùng đang hoạt động ổn định ({$activeUsers}/{$totalUsers})."
                    . ($lockedUsers > 0 ? " Có {$lockedUsers} tài khoản đang bị khóa." : ' Không có tài khoản bị khóa.'),
            ],
            [
                'badge' => 'Xu hướng chi tiêu',
                'tone' => 'info',
                'text' => $topCat
                    ? "Danh mục \"{$topCat->name}\" dẫn đầu toàn hệ thống với {$topCat->cnt} giao dịch (" . number_format((float) $topCat->total, 0, ',', '.') . ' ₫).'
                    : 'Chưa có đủ dữ liệu giao dịch chi tiêu để xếp hạng danh mục.',
            ],
            [
                'badge' => 'Đồng bộ MySQL Live',
                'tone' => 'primary',
                'text' => "Hệ thống đang xử lý {$totalTx} giao dịch thật (hôm nay +{$txToday} giao dịch) với tổng lưu lượng quy đổi " . number_format($totalVolumeVnd, 0, ',', '.') . ' ₫.',
            ],
        ];

        return [
            'active_rate' => $activeRate,
            'tx_today' => $txToday,
            'signals' => $signals,
        ];
    }
}
