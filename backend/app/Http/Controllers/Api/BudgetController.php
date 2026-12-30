<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Budget\StoreBudgetRequest;
use App\Http\Requests\Budget\UpdateBudgetRequest;
use App\Http\Resources\BudgetResource;
use App\Models\Budget;
use App\Models\BudgetCategory;
use App\Models\Currency;
use App\Services\BudgetService;
use App\Support\ApiResponse;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BudgetController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly BudgetService $budgetService)
    {
    }

    /**
     * GET /api/v1/budgets - Danh sách ngân sách (lọc theo tháng, năm)
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Budget::with(['currency', 'wallet', 'budgetCategories.category'])
            ->where('user_id', $user->id);

        if ($request->filled('month')) {
            $query->where('month', $request->integer('month'));
        }
        if ($request->filled('year')) {
            $query->where('year', $request->integer('year'));
        }

        $budgets = $query->orderByDesc('year')->orderByDesc('month')->orderByDesc('id')->get();

        return $this->success(BudgetResource::collection($budgets));
    }

    /**
     * POST /api/v1/budgets - Tạo ngân sách theo tháng và theo danh mục
     */
    public function store(StoreBudgetRequest $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validated();

        $budget = DB::transaction(function () use ($user, $data) {
            $month = (int) $data['month'];
            $year = (int) $data['year'];
            $startDate = Carbon::create($year, $month, 1)->startOfMonth();
            $endDate = $startDate->copy()->endOfMonth();

            $currencyId = $data['currency_id']
                ?? $user->primary_currency_id
                ?? Currency::where('is_default', true)->value('id');

            $budget = Budget::create([
                'uuid' => $data['uuid'] ?? null,
                'user_id' => $user->id,
                'currency_id' => $currencyId,
                'wallet_id' => $data['wallet_id'] ?? null,
                'name' => $data['name'],
                'month' => $month,
                'year' => $year,
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
                'total_limit' => number_format((float) $data['total_limit'], 4, '.', ''),
                'spent_amount' => 0,
                'warning_threshold' => $data['warning_threshold'] ?? 80.00,
                'note' => $data['note'] ?? null,
                'version' => 1,
                'synced_at' => now(),
            ]);

            if (!empty($data['categories'])) {
                foreach ($data['categories'] as $catItem) {
                    BudgetCategory::updateOrCreate(
                        [
                            'budget_id' => $budget->id,
                            'category_id' => $catItem['category_id'],
                        ],
                        [
                            'limit_amount' => number_format((float) $catItem['limit_amount'], 4, '.', ''),
                            'warning_threshold' => $catItem['warning_threshold'] ?? ($data['warning_threshold'] ?? 80.00),
                        ]
                    );
                }
            }

            // Tự động tính ngay số tiền đã chi thực tế của tháng/năm đó từ các giao dịch đã có
            $this->budgetService->recalculateForUserAndMonth($user->id, $month, $year);

            return $budget->fresh(['currency', 'wallet', 'budgetCategories.category']);
        });

        return $this->success(new BudgetResource($budget), __('messages.budget.created'), 201);
    }

    /**
     * GET /api/v1/budgets/{budget}
     */
    public function show(Budget $budget): JsonResponse
    {
        $this->authorize('view', $budget);

        $budget->load(['currency', 'wallet', 'budgetCategories.category']);

        return $this->success(new BudgetResource($budget));
    }

    /**
     * PUT /api/v1/budgets/{budget}
     */
    public function update(UpdateBudgetRequest $request, Budget $budget): JsonResponse
    {
        $this->authorize('update', $budget);
        $data = $request->validated();

        $updated = DB::transaction(function () use ($request, $budget, $data) {
            $categories = $data['categories'] ?? null;
            unset($data['categories']);

            $budget->fill($data);
            $budget->version = (int) $budget->version + 1;
            $budget->synced_at = now();
            $budget->save();

            if (is_array($categories)) {
                $keepCategoryIds = [];
                foreach ($categories as $catItem) {
                    $keepCategoryIds[] = $catItem['category_id'];
                    BudgetCategory::updateOrCreate(
                        [
                            'budget_id' => $budget->id,
                            'category_id' => $catItem['category_id'],
                        ],
                        [
                            'limit_amount' => number_format((float) $catItem['limit_amount'], 4, '.', ''),
                            'warning_threshold' => $catItem['warning_threshold'] ?? $budget->warning_threshold,
                        ]
                    );
                }
                BudgetCategory::where('budget_id', $budget->id)
                    ->whereNotIn('category_id', $keepCategoryIds)
                    ->delete();
            }

            $this->budgetService->recalculateForUserAndMonth($request->user()->id, (int) $budget->month, (int) $budget->year);

            return $budget->fresh(['currency', 'wallet', 'budgetCategories.category']);
        });

        return $this->success(new BudgetResource($updated), __('messages.budget.updated'));
    }

    /**
     * DELETE /api/v1/budgets/{budget}
     */
    public function destroy(Budget $budget): JsonResponse
    {
        $this->authorize('delete', $budget);

        $budget->delete();

        return $this->success(null, __('messages.budget.deleted'));
    }
}