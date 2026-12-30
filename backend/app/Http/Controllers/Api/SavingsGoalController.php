<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Savings\StoreSavingsContributionRequest;
use App\Http\Requests\Savings\StoreSavingsGoalRequest;
use App\Http\Requests\Savings\UpdateSavingsGoalRequest;
use App\Http\Resources\SavingsContributionResource;
use App\Http\Resources\SavingsGoalResource;
use App\Models\SavingsContribution;
use App\Models\SavingsGoal;
use App\Services\SavingsService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SavingsGoalController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly SavingsService $savingsService)
    {
    }

    /**
     * GET /api/v1/savings-goals - Danh sách mục tiêu tiết kiệm
     */
    public function index(Request $request): JsonResponse
    {
        $query = SavingsGoal::with(['currency', 'wallet', 'contributions.fromWallet'])
            ->where('user_id', $request->user()->id);

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        $goals = $query->orderBy('deadline_date')->orderByDesc('id')->get();

        return $this->success(SavingsGoalResource::collection($goals));
    }

    /**
     * POST /api/v1/savings-goals - Tạo mục tiêu tiết kiệm mới
     */
    public function store(StoreSavingsGoalRequest $request): JsonResponse
    {
        $goal = $this->savingsService->createGoal($request->user(), $request->validated());

        return $this->success(new SavingsGoalResource($goal), __('messages.savings.goal_created'), 201);
    }

    /**
     * GET /api/v1/savings-goals/{savingsGoal} - Chi tiết mục tiêu & lịch sử đóng góp
     */
    public function show(SavingsGoal $savingsGoal): JsonResponse
    {
        $this->authorize('view', $savingsGoal);

        $savingsGoal->load(['currency', 'wallet', 'contributions.fromWallet', 'contributions.currency']);

        return $this->success(new SavingsGoalResource($savingsGoal));
    }

    /**
     * PUT /api/v1/savings-goals/{savingsGoal}
     */
    public function update(UpdateSavingsGoalRequest $request, SavingsGoal $savingsGoal): JsonResponse
    {
        $this->authorize('update', $savingsGoal);

        $updated = $this->savingsService->updateGoal($request->user(), $savingsGoal, $request->validated());

        return $this->success(new SavingsGoalResource($updated), __('messages.savings.goal_updated'));
    }

    /**
     * DELETE /api/v1/savings-goals/{savingsGoal}
     */
    public function destroy(SavingsGoal $savingsGoal): JsonResponse
    {
        $this->authorize('delete', $savingsGoal);

        $savingsGoal->delete();

        return $this->success(null, __('messages.savings.goal_deleted'));
    }

    /**
     * POST /api/v1/savings-goals/{savingsGoal}/contributions - Ghi nhận số tiền đóng góp tiết kiệm
     */
    public function storeContribution(StoreSavingsContributionRequest $request, SavingsGoal $savingsGoal): JsonResponse
    {
        $this->authorize('update', $savingsGoal);

        $contribution = $this->savingsService->addContribution(
            $request->user(),
            $savingsGoal,
            $request->validated()
        );

        return $this->success([
            'contribution' => new SavingsContributionResource($contribution),
            'goal' => new SavingsGoalResource($savingsGoal->fresh(['currency', 'wallet', 'contributions.fromWallet'])),
        ], __('messages.savings.contribution_added'), 201);
    }

    /**
     * DELETE /api/v1/savings-contributions/{contribution}
     */
    public function destroyContribution(SavingsContribution $contribution): JsonResponse
    {
        $this->authorize('delete', $contribution);

        $this->savingsService->deleteContribution($contribution);

        return $this->success(null, __('messages.savings.contribution_deleted'));
    }
}