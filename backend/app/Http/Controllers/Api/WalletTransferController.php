<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transfer\StoreTransferRequest;
use App\Http\Resources\WalletTransferResource;
use App\Models\WalletTransfer;
use App\Services\TransferService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WalletTransferController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly TransferService $transferService)
    {
    }

    /**
     * GET /api/v1/wallet-transfers - Lịch sử chuyển tiền giữa các ví
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = WalletTransfer::with(['fromWallet.currency', 'toWallet.currency', 'fromCurrency', 'toCurrency'])
            ->where('user_id', $user->id);

        if ($request->filled('wallet_id')) {
            $wId = $request->integer('wallet_id');
            $query->where(function ($q) use ($wId) {
                $q->where('from_wallet_id', $wId)->orWhere('to_wallet_id', $wId);
            });
        }

        if ($request->filled('month')) {
            $query->whereMonth('transfer_date', $request->integer('month'));
        }

        if ($request->filled('year')) {
            $query->whereYear('transfer_date', $request->integer('year'));
        }

        $transfers = $query->orderByDesc('transfer_date')->orderByDesc('id')->get();

        return $this->success(WalletTransferResource::collection($transfers));
    }

    /**
     * POST /api/v1/wallet-transfers - Thực hiện chuyển tiền liên ví trong DB Transaction
     */
    public function store(StoreTransferRequest $request): JsonResponse
    {
        $transfer = $this->transferService->createTransfer($request->user(), $request->validated());

        return $this->success(new WalletTransferResource($transfer), __('messages.transfer.created'), 201);
    }

    /**
     * GET /api/v1/wallet-transfers/{walletTransfer} - Chi tiết giao dịch chuyển tiền
     */
    public function show(WalletTransfer $walletTransfer): JsonResponse
    {
        $this->authorize('view', $walletTransfer);

        $walletTransfer->load(['fromWallet.currency', 'toWallet.currency', 'fromCurrency', 'toCurrency']);

        return $this->success(new WalletTransferResource($walletTransfer));
    }

    /**
     * DELETE /api/v1/wallet-transfers/{walletTransfer} - Hủy chuyển tiền và hoàn trả số dư 2 ví
     */
    public function destroy(WalletTransfer $walletTransfer): JsonResponse
    {
        $this->authorize('delete', $walletTransfer);

        $this->transferService->deleteTransfer($walletTransfer);

        return $this->success(null, __('messages.transfer.deleted'));
    }
}