<?php

namespace App\Services;

use App\Models\User;
use App\Models\Wallet;
use App\Models\WalletTransfer;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Dịch vụ Chuyển tiền nội bộ giữa các ví (Wallet Transfer).
 *
 * Quy tắc bắt buộc:
 *  - Kiểm tra cả 2 ví thuộc quyền sở hữu của người dùng và 2 ví khác nhau.
 *  - Kiểm tra số dư ví nguồn >= (số tiền chuyển + phí chuyển tiền).
 *  - Tính tỷ giá nếu 2 ví khác loại tiền tệ và lưu cứng tỷ giá lịch sử.
 *  - Trừ tiền ví nguồn (source_amount + transfer_fee) và cộng tiền ví nhận (destination_amount).
 *  - Thực thi toàn bộ trong DB Transaction có khóa dòng lockForUpdate().
 *  - Chuyển tiền nội bộ được lưu ở bảng wallet_transfers, KHÔNG tính vào thu nhập hay chi tiêu.
 */
class TransferService
{
    public function __construct(private readonly CurrencyService $currencyService)
    {
    }

    public function createTransfer(User $user, array $data): WalletTransfer
    {
        return DB::transaction(function () use ($user, $data) {
            if (!empty($data['uuid'])) {
                $existing = WalletTransfer::where('uuid', $data['uuid'])
                    ->where('user_id', $user->id)
                    ->first();
                if ($existing) {
                    return $existing->load(['fromWallet.currency', 'toWallet.currency', 'fromCurrency', 'toCurrency']);
                }
            }

            if ((int) $data['from_wallet_id'] === (int) $data['to_wallet_id']) {
                throw ValidationException::withMessages([
                    'to_wallet_id' => [__('messages.transfer.same_wallet')],
                ]);
            }

            // Khóa 2 ví theo thứ tự ID tăng dần để phòng tránh Deadlock tuyệt đối
            $ids = [(int) $data['from_wallet_id'], (int) $data['to_wallet_id']];
            sort($ids);
            Wallet::whereIn('id', $ids)->lockForUpdate()->get();

            $fromWallet = Wallet::with('currency')
                ->where('id', $data['from_wallet_id'])
                ->where('user_id', $user->id)
                ->first();

            $toWallet = Wallet::with('currency')
                ->where('id', $data['to_wallet_id'])
                ->where('user_id', $user->id)
                ->first();

            if (!$fromWallet || !$toWallet) {
                throw ValidationException::withMessages([
                    'from_wallet_id' => [__('messages.wallet.not_owned')],
                ]);
            }

            $sourceAmount = (float) $this->currencyService->roundByCurrency($data['source_amount'], $fromWallet->currency);
            $transferFee = (float) $this->currencyService->roundByCurrency($data['transfer_fee'] ?? 0, $fromWallet->currency);
            $totalDeduction = $sourceAmount + $transferFee;

            // Kiểm tra số dư ví nguồn
            if ((float) $fromWallet->current_balance < $totalDeduction) {
                throw ValidationException::withMessages([
                    'source_amount' => [__('messages.transfer.insufficient_balance')],
                ]);
            }

            $transferDate = isset($data['transfer_date']) ? Carbon::parse($data['transfer_date']) : now();

            // Xác định tỷ giá quy đổi giữa ví nguồn và ví nhận
            if ($fromWallet->currency_id === $toWallet->currency_id) {
                $exchangeRate = '1.00000000';
                $destinationAmount = number_format($sourceAmount, 4, '.', '');
            } else {
                $exchangeRate = !empty($data['exchange_rate'])
                    ? number_format((float) $data['exchange_rate'], 8, '.', '')
                    : $this->currencyService->getRateAt($fromWallet->currency_id, $toWallet->currency_id, $transferDate);

                $destinationAmount = !empty($data['destination_amount'])
                    ? $this->currencyService->roundByCurrency($data['destination_amount'], $toWallet->currency)
                    : $this->currencyService->convertAmount($sourceAmount, $exchangeRate, $toWallet->currency);
            }

            // Trừ tiền ví nguồn và cộng tiền ví nhận
            $fromWallet->current_balance = number_format((float) $fromWallet->current_balance - $totalDeduction, 4, '.', '');
            $fromWallet->version = (int) $fromWallet->version + 1;
            $fromWallet->save();

            $toWallet->current_balance = number_format((float) $toWallet->current_balance + (float) $destinationAmount, 4, '.', '');
            $toWallet->version = (int) $toWallet->version + 1;
            $toWallet->save();

            $transfer = WalletTransfer::create([
                'uuid' => $data['uuid'] ?? null,
                'user_id' => $user->id,
                'from_wallet_id' => $fromWallet->id,
                'to_wallet_id' => $toWallet->id,
                'from_currency_id' => $fromWallet->currency_id,
                'to_currency_id' => $toWallet->currency_id,
                'source_amount' => number_format($sourceAmount, 4, '.', ''),
                'exchange_rate' => $exchangeRate,
                'destination_amount' => $destinationAmount,
                'transfer_fee' => number_format($transferFee, 4, '.', ''),
                'transfer_date' => $transferDate,
                'note' => $data['note'] ?? null,
                'version' => 1,
                'synced_at' => now(),
            ]);

            return $transfer->load(['fromWallet.currency', 'toWallet.currency', 'fromCurrency', 'toCurrency']);
        });
    }

    /**
     * Hủy (xóa mềm) giao dịch chuyển tiền và hoàn trả số dư về cả 2 ví.
     */
    public function deleteTransfer(WalletTransfer $transfer): void
    {
        DB::transaction(function () use ($transfer) {
            $ids = [(int) $transfer->from_wallet_id, (int) $transfer->to_wallet_id];
            sort($ids);
            Wallet::whereIn('id', $ids)->lockForUpdate()->get();

            $fromWallet = Wallet::findOrFail($transfer->from_wallet_id);
            $toWallet = Wallet::findOrFail($transfer->to_wallet_id);

            $totalDeduction = (float) $transfer->source_amount + (float) $transfer->transfer_fee;

            $fromWallet->current_balance = number_format((float) $fromWallet->current_balance + $totalDeduction, 4, '.', '');
            $fromWallet->version = (int) $fromWallet->version + 1;
            $fromWallet->save();

            $toWallet->current_balance = number_format((float) $toWallet->current_balance - (float) $transfer->destination_amount, 4, '.', '');
            $toWallet->version = (int) $toWallet->version + 1;
            $toWallet->save();

            $transfer->version = (int) $transfer->version + 1;
            $transfer->save();
            $transfer->delete();
        });
    }
}