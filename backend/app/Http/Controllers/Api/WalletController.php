<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Wallet\StoreWalletRequest;
use App\Http\Requests\Wallet\UpdateWalletRequest;
use App\Http\Resources\WalletResource;
use App\Models\Wallet;
use App\Services\WalletInterestService;
use App\Services\WalletService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WalletController extends Controller
{
    use ApiResponse;

    public function __construct(
        private readonly WalletService $walletService,
        private readonly WalletInterestService $walletInterestService,
    ) {}

    /**
     * GET /api/v1/wallets - Danh sách ví của người dùng + Tổng tài sản quy đổi
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->walletInterestService->accrueForUser($user);

        $query = Wallet::with('currency')
            ->where('user_id', $user->id)
            ->orderByDesc('is_active')
            ->orderBy('id');

        if ($request->filled('type')) {
            $query->where('type', $request->string('type'));
        }
        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        $wallets = $query->get();
        $netWorth = $this->walletService->calculateTotalNetWorth($user);

        return $this->success([
            'wallets' => WalletResource::collection($wallets),
            'summary' => $netWorth,
        ]);
    }

    /**
     * POST /api/v1/wallets - Tạo ví mới
     */
    public function store(StoreWalletRequest $request): JsonResponse
    {
        $wallet = $this->walletService->createWallet($request->user(), $request->validated());

        return $this->success(new WalletResource($wallet), __('messages.wallet.created'), 201);
    }

    /**
     * GET /api/v1/wallets/{wallet} - Xem chi tiết ví (Kiểm tra quyền sở hữu qua WalletPolicy)
     */
    public function show(Request $request, Wallet $wallet): JsonResponse
    {
        $this->authorize('view', $wallet);
        $this->walletInterestService->accrueForUser($request->user(), $wallet->id);

        return $this->success(new WalletResource($wallet->refresh()->load('currency')));
    }

    /**
     * PUT /api/v1/wallets/{wallet} - Cập nhật thông tin ví
     */
    public function update(UpdateWalletRequest $request, Wallet $wallet): JsonResponse
    {
        $this->authorize('update', $wallet);
        $this->walletInterestService->accrueForUser($request->user(), $wallet->id);

        $updated = $this->walletService->updateWallet($wallet, $request->validated());

        return $this->success(new WalletResource($updated), __('messages.wallet.updated'));
    }

    /**
     * DELETE /api/v1/wallets/{wallet} - Xóa mềm ví tiền
     */
    public function destroy(Wallet $wallet): JsonResponse
    {
        $this->authorize('delete', $wallet);

        $wallet->version = (int) $wallet->version + 1;
        $wallet->is_active = false;
        $wallet->save();
        $wallet->delete();

        return $this->success(null, __('messages.wallet.deleted'));
    }
}
