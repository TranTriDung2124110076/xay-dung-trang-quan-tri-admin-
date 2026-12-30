<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transaction\StoreTransactionRequest;
use App\Http\Requests\Transaction\UpdateTransactionRequest;
use App\Http\Resources\TransactionImageResource;
use App\Http\Resources\TransactionResource;
use App\Models\Transaction;
use App\Models\TransactionImage;
use App\Services\TransactionService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly TransactionService $transactionService)
    {
    }

    /**
     * GET /api/v1/transactions - Danh sách giao dịch có tìm kiếm & bộ lọc đa chiều:
     * Lọc theo ngày (date, start_date, end_date), tháng (month), năm (year),
     * ví (wallet_id), danh mục (category_id), loại giao dịch (type), từ khóa (search).
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Transaction::with(['wallet.currency', 'category', 'currency', 'primaryCurrency', 'images'])
            ->where('user_id', $user->id);

        if ($request->filled('type')) {
            $query->where('type', $request->string('type'));
        }

        if ($request->filled('wallet_id')) {
            $query->where('wallet_id', $request->integer('wallet_id'));
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }

        if ($request->filled('date')) {
            $query->whereDate('transaction_date', $request->string('date'));
        }

        if ($request->filled('start_date')) {
            $query->whereDate('transaction_date', '>=', $request->string('start_date'));
        }

        if ($request->filled('end_date')) {
            $query->whereDate('transaction_date', '<=', $request->string('end_date'));
        }

        if ($request->filled('month')) {
            $query->whereMonth('transaction_date', $request->integer('month'));
        }

        if ($request->filled('year')) {
            $query->whereYear('transaction_date', $request->integer('year'));
        }

        if ($request->filled('search')) {
            $kw = '%' . trim((string) $request->string('search')) . '%';
            $query->where(function ($q) use ($kw) {
                $q->where('title', 'like', $kw)
                    ->orWhere('note', 'like', $kw)
                    ->orWhere('location', 'like', $kw);
            });
        }

        // Tính tổng thu và tổng chi của tập kết quả đang lọc (quy đổi về tiền tệ chính theo tỷ giá lịch sử)
        $totalIncome = (float) (clone $query)->where('type', 'income')->sum('converted_amount');
        $totalExpense = (float) (clone $query)->where('type', 'expense')->sum('converted_amount');

        $perPage = min(max($request->integer('per_page', 20), 1), 100);
        $paginator = $query->orderByDesc('transaction_date')->orderByDesc('id')->paginate($perPage);

        return $this->success([
            'items' => TransactionResource::collection($paginator->items()),
            'summary' => [
                'total_income' => number_format($totalIncome, 4, '.', ''),
                'total_expense' => number_format($totalExpense, 4, '.', ''),
                'net_amount' => number_format($totalIncome - $totalExpense, 4, '.', ''),
            ],
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    /**
     * POST /api/v1/transactions - Thêm giao dịch thu hoặc chi (hỗ trợ đính kèm ảnh hóa đơn)
     */
    public function store(StoreTransactionRequest $request): JsonResponse
    {
        $files = $this->extractReceiptFiles($request);
        $transaction = $this->transactionService->createTransaction(
            $request->user(),
            $request->validated(),
            $files
        );

        return $this->success(new TransactionResource($transaction), __('messages.transaction.created'), 201);
    }

    /**
     * GET /api/v1/transactions/{transaction} - Xem chi tiết giao dịch
     */
    public function show(Transaction $transaction): JsonResponse
    {
        $this->authorize('view', $transaction);

        $transaction->load(['wallet.currency', 'category', 'currency', 'primaryCurrency', 'images']);

        return $this->success(new TransactionResource($transaction));
    }

    /**
     * PUT|POST /api/v1/transactions/{transaction} - Chỉnh sửa giao dịch
     */
    public function update(UpdateTransactionRequest $request, Transaction $transaction): JsonResponse
    {
        $this->authorize('update', $transaction);

        $files = $this->extractReceiptFiles($request);
        $updated = $this->transactionService->updateTransaction(
            $request->user(),
            $transaction,
            $request->validated(),
            $files
        );

        return $this->success(new TransactionResource($updated), __('messages.transaction.updated'));
    }

    /**
     * DELETE /api/v1/transactions/{transaction} - Xóa mềm giao dịch & hoàn số dư ví
     */
    public function destroy(Request $request, Transaction $transaction): JsonResponse
    {
        $this->authorize('delete', $transaction);

        $this->transactionService->deleteTransaction($request->user(), $transaction);

        return $this->success(null, __('messages.transaction.deleted'));
    }

    /**
     * POST /api/v1/transactions/{transaction}/images - Đính kèm thêm ảnh hóa đơn vào giao dịch
     */
    public function uploadImages(Request $request, Transaction $transaction): JsonResponse
    {
        $this->authorize('update', $transaction);

        $request->validate([
            'receipt' => ['required_without:receipts', 'nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'receipts' => ['required_without:receipt', 'nullable', 'array', 'max:5'],
            'receipts.*' => ['file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $files = $this->extractReceiptFiles($request);
        $this->transactionService->storeReceiptImages($transaction, $files);

        return $this->success(
            TransactionImageResource::collection($transaction->images()->get()),
            __('messages.transaction.image_uploaded'),
            201
        );
    }

    /**
     * DELETE /api/v1/transaction-images/{image} - Xóa ảnh hóa đơn
     */
    public function destroyImage(TransactionImage $image): JsonResponse
    {
        $this->authorize('delete', $image);

        $this->transactionService->deleteReceiptImage($image);

        return $this->success(null, __('messages.transaction.image_deleted'));
    }

    private function extractReceiptFiles(Request $request): array
    {
        $files = [];
        if ($request->hasFile('receipt')) {
            $files[] = $request->file('receipt');
        }
        if ($request->hasFile('receipts')) {
            foreach ((array) $request->file('receipts') as $f) {
                $files[] = $f;
            }
        }

        return $files;
    }
}