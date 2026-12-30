<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Recurring\StoreRecurringTransactionRequest;
use App\Http\Requests\Recurring\UpdateRecurringTransactionRequest;
use App\Http\Resources\RecurringTransactionResource;
use App\Http\Resources\TransactionResource;
use App\Models\RecurringTransaction;
use App\Models\Wallet;
use App\Services\RecurringService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class RecurringTransactionController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly RecurringService $recurringService)
    {
    }

    /**
     * GET /api/v1/recurring-transactions
     */
    public function index(Request $request): JsonResponse
    {
        $items = RecurringTransaction::with(['wallet.currency', 'category', 'currency'])
            ->where('user_id', $request->user()->id)
            ->orderByDesc('is_active')
            ->orderBy('next_due_date')
            ->get();

        return $this->success(RecurringTransactionResource::collection($items));
    }

    /**
     * POST /api/v1/recurring-transactions
     */
    public function store(StoreRecurringTransactionRequest $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validated();

        $wallet = Wallet::where('id', $data['wallet_id'])->where('user_id', $user->id)->first();
        if (!$wallet) {
            throw ValidationException::withMessages([
                'wallet_id' => [__('messages.wallet.not_owned')],
            ]);
        }

        $recurring = RecurringTransaction::create([
            'uuid' => $data['uuid'] ?? null,
            'user_id' => $user->id,
            'wallet_id' => $wallet->id,
            'category_id' => $data['category_id'],
            'currency_id' => $wallet->currency_id,
            'title' => $data['title'],
            'type' => $data['type'],
            'amount' => number_format((float) $data['amount'], 4, '.', ''),
            'frequency' => $data['frequency'],
            'interval_count' => $data['interval_count'] ?? 1,
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'] ?? null,
            'next_due_date' => $data['start_date'],
            'last_processed_date' => null,
            'auto_create_transaction' => $data['auto_create_transaction'] ?? false,
            'is_active' => $data['is_active'] ?? true,
            'note' => $data['note'] ?? null,
            'version' => 1,
            'synced_at' => now(),
        ]);

        return $this->success(
            new RecurringTransactionResource($recurring->load(['wallet.currency', 'category', 'currency'])),
            __('messages.recurring.created'),
            201
        );
    }

    /**
     * GET /api/v1/recurring-transactions/{recurringTransaction}
     */
    public function show(RecurringTransaction $recurringTransaction): JsonResponse
    {
        $this->authorize('view', $recurringTransaction);

        $recurringTransaction->load(['wallet.currency', 'category', 'currency']);

        return $this->success(new RecurringTransactionResource($recurringTransaction));
    }

    /**
     * PUT /api/v1/recurring-transactions/{recurringTransaction}
     */
    public function update(UpdateRecurringTransactionRequest $request, RecurringTransaction $recurringTransaction): JsonResponse
    {
        $this->authorize('update', $recurringTransaction);

        $recurringTransaction->fill($request->validated());
        $recurringTransaction->version = (int) $recurringTransaction->version + 1;
        $recurringTransaction->synced_at = now();
        $recurringTransaction->save();

        return $this->success(
            new RecurringTransactionResource($recurringTransaction->load(['wallet.currency', 'category', 'currency'])),
            __('messages.recurring.updated')
        );
    }

    /**
     * DELETE /api/v1/recurring-transactions/{recurringTransaction}
     */
    public function destroy(RecurringTransaction $recurringTransaction): JsonResponse
    {
        $this->authorize('delete', $recurringTransaction);

        $recurringTransaction->delete();

        return $this->success(null, __('messages.recurring.deleted'));
    }

    /**
     * POST /api/v1/recurring-transactions/{recurringTransaction}/record
     * Ghi nhận kỳ giao dịch hiện tại và tự động chuyển next_due_date sang kỳ kế tiếp (chống trùng lặp).
     */
    public function recordOccurrence(Request $request, RecurringTransaction $recurringTransaction): JsonResponse
    {
        $this->authorize('update', $recurringTransaction);

        $transaction = $this->recurringService->processOccurrence($request->user(), $recurringTransaction);

        return $this->success([
            'transaction' => new TransactionResource($transaction),
            'recurring' => new RecurringTransactionResource($recurringTransaction->fresh(['wallet.currency', 'category', 'currency'])),
        ], __('messages.recurring.processed'), 201);
    }

    /**
     * POST /api/v1/recurring-transactions/check-due
     * Kiểm tra các giao dịch định kỳ đến hạn để tự động nhắc nhở hoặc ghi nhận.
     */
    public function checkDue(Request $request): JsonResponse
    {
        $summary = $this->recurringService->checkDueForUser($request->user());

        return $this->success($summary);
    }
}