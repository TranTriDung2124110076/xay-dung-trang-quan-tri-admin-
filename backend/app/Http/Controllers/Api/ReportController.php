<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TransactionResource;
use App\Models\Transaction;
use App\Services\ReportService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly ReportService $reportService)
    {
    }

    /**
     * GET /api/v1/reports/overview
     * Thống kê tổng thu, tổng chi, tổng tài sản, số dư từng ví, biểu đồ tròn/cột/đường
     * theo Ngày (daily), Tuần (weekly), Tháng (monthly), Năm (yearly).
     */
    public function overview(Request $request): JsonResponse
    {
        $report = $this->reportService->getOverviewReport($request->user(), $request->all());

        return $this->success($report);
    }

    /**
     * GET /api/v1/reports/monthly-export
     * Trả về dữ liệu báo cáo tháng đầy đủ + danh sách giao dịch để Mobile App xuất file PDF
     * hoặc tải trực tiếp trang báo cáo HTML chuẩn in ấn.
     */
    public function monthlyExport(Request $request): JsonResponse
    {
        $user = $request->user();
        $month = $request->integer('month', (int) now()->month);
        $year = $request->integer('year', (int) now()->year);

        $overview = $this->reportService->getOverviewReport($user, [
            'period' => 'monthly',
            'month' => $month,
            'year' => $year,
        ]);

        $transactions = Transaction::with(['wallet.currency', 'category', 'currency'])
            ->where('user_id', $user->id)
            ->whereYear('transaction_date', $year)
            ->whereMonth('transaction_date', $month)
            ->orderBy('transaction_date')
            ->get();

        return $this->success([
            'user' => [
                'full_name' => $user->full_name,
                'email' => $user->email,
            ],
            'month' => $month,
            'year' => $year,
            'generated_at' => now()->toIso8601String(),
            'report' => $overview,
            'transactions' => TransactionResource::collection($transactions),
        ]);
    }
}