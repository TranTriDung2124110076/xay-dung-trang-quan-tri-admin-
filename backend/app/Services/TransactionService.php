<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Currency;
use App\Models\Transaction;
use App\Models\TransactionImage;
use App\Models\User;
use App\Models\Wallet;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

/**
 * Dịch vụ xử lý Giao dịch Thu nhập (income) & Chi tiêu (expense)
 * kèm cập nhật số dư ví nguyên tử (DB Transaction), lưu tỷ giá lịch sử và đính kèm ảnh hóa đơn.
 */
class TransactionService
{
    public function __construct(
        private readonly CurrencyService $currencyService,
        private readonly BudgetService $budgetService,
    ) {
    }

    /**
     * Tạo mới giao dịch thu hoặc chi.
     */
    public function createTransaction(User $user, array $data, array $receiptFiles = []): Transaction
    {
        return DB::transaction(function () use ($user, $data, $receiptFiles) {
            // Chống trùng lặp UUID nếu giao dịch đã được đồng bộ trước đó
            if (!empty($data['uuid'])) {
                $existing = Transaction::where('uuid', $data['uuid'])
                    ->where('user_id', $user->id)
                    ->first();
                if ($existing) {
                    return $existing->load(['wallet.currency', 'category', 'currency', 'primaryCurrency', 'images']);
                }
            }

            // Khóa dòng ví để cập nhật số dư an toàn
            $wallet = Wallet::with('currency')
                ->where('id', $data['wallet_id'])
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (!$wallet) {
                throw ValidationException::withMessages([
                    'wallet_id' => [__('messages.wallet.not_owned')],
                ]);
            }

            $category = Category::where('id', $data['category_id'])
                ->where(function ($q) use ($user) {
                    $q->where('is_system', true)->orWhere('user_id', $user->id);
                })
                ->first();

            if (!$category) {
                throw ValidationException::withMessages([
                    'category_id' => [__('messages.category.not_found')],
                ]);
            }

            if ($category->type !== $data['type']) {
                throw ValidationException::withMessages([
                    'category_id' => [__('messages.category.type_mismatch')],
                ]);
            }

            $txDate = isset($data['transaction_date'])
                ? Carbon::parse($data['transaction_date'])->setTimezone(config('app.timezone'))
                : now();
            $primaryCurrency = $user->primaryCurrency ?: Currency::where('is_default', true)->first();

            // Tính tỷ giá lịch sử tại thời điểm giao dịch (hoặc dùng tỷ giá custom nếu truyền lên)
            $exchangeRate = !empty($data['exchange_rate'])
                ? number_format((float) $data['exchange_rate'], 8, '.', '')
                : $this->currencyService->getRateAt($wallet->currency_id, $primaryCurrency->id, $txDate);

            $amount = $this->currencyService->roundByCurrency($data['amount'], $wallet->currency);
            $convertedAmount = $this->currencyService->convertAmount($amount, $exchangeRate, $primaryCurrency);

            // Cập nhật số dư ví
            if ($data['type'] === 'income') {
                $wallet->current_balance = number_format((float) $wallet->current_balance + (float) $amount, 4, '.', '');
            } else {
                $wallet->current_balance = number_format((float) $wallet->current_balance - (float) $amount, 4, '.', '');
            }
            $wallet->version = (int) $wallet->version + 1;
            $wallet->save();

            $transaction = Transaction::create([
                'uuid' => $data['uuid'] ?? null,
                'user_id' => $user->id,
                'wallet_id' => $wallet->id,
                'category_id' => $category->id,
                'currency_id' => $wallet->currency_id,
                'type' => $data['type'],
                'amount' => $amount,
                'primary_currency_id' => $primaryCurrency->id,
                'exchange_rate' => $exchangeRate,
                'converted_amount' => $convertedAmount,
                'transaction_date' => $txDate,
                'title' => $data['title'] ?? $category->name,
                'note' => $data['note'] ?? null,
                'location' => $data['location'] ?? null,
                'recurring_transaction_id' => $data['recurring_transaction_id'] ?? null,
                'created_offline' => (bool) ($data['created_offline'] ?? false),
                'version' => 1,
                'synced_at' => now(),
            ]);

            // Lưu ảnh hóa đơn đính kèm (nếu có)
            $this->storeReceiptImages($transaction, $receiptFiles);

            // Nếu là khoản chi, tự động tính lại ngân sách tháng tương ứng
            if ($transaction->type === 'expense') {
                $this->budgetService->recalculateForDate($user->id, $txDate);
            }

            return $transaction->load(['wallet.currency', 'category', 'currency', 'primaryCurrency', 'images']);
        });
    }

    /**
     * Chỉnh sửa giao dịch: Hoàn tác số tiền cũ trên ví cũ, áp dụng số tiền mới trên ví mới.
     */
    public function updateTransaction(User $user, Transaction $transaction, array $data, array $receiptFiles = []): Transaction
    {
        return DB::transaction(function () use ($user, $transaction, $data, $receiptFiles) {
            $oldWallet = Wallet::where('id', $transaction->wallet_id)->lockForUpdate()->firstOrFail();
            $oldDate = Carbon::parse($transaction->transaction_date);
            $oldType = $transaction->type;

            // 1. Hoàn tác giao dịch cũ khỏi ví cũ
            if ($transaction->type === 'income') {
                $oldWallet->current_balance = number_format((float) $oldWallet->current_balance - (float) $transaction->amount, 4, '.', '');
            } else {
                $oldWallet->current_balance = number_format((float) $oldWallet->current_balance + (float) $transaction->amount, 4, '.', '');
            }
            $oldWallet->version = (int) $oldWallet->version + 1;
            $oldWallet->save();

            // 2. Xác định ví mới, danh mục mới, loại giao dịch mới
            $newWalletId = $data['wallet_id'] ?? $transaction->wallet_id;
            $newWallet = ($newWalletId == $oldWallet->id)
                ? $oldWallet->load('currency')
                : Wallet::with('currency')->where('id', $newWalletId)->where('user_id', $user->id)->lockForUpdate()->first();

            if (!$newWallet) {
                throw ValidationException::withMessages([
                    'wallet_id' => [__('messages.wallet.not_owned')],
                ]);
            }

            $newType = $data['type'] ?? $transaction->type;
            $newCategoryId = $data['category_id'] ?? $transaction->category_id;
            $category = Category::where('id', $newCategoryId)
                ->where(function ($q) use ($user) {
                    $q->where('is_system', true)->orWhere('user_id', $user->id);
                })
                ->first();

            if (!$category || $category->type !== $newType) {
                throw ValidationException::withMessages([
                    'category_id' => [__('messages.category.type_mismatch')],
                ]);
            }

            $newDate = isset($data['transaction_date'])
                ? Carbon::parse($data['transaction_date'])->setTimezone(config('app.timezone'))
                : $oldDate;
            $newAmount = $this->currencyService->roundByCurrency($data['amount'] ?? $transaction->amount, $newWallet->currency);

            $primaryCurrency = $user->primaryCurrency ?: Currency::findOrFail($transaction->primary_currency_id);

            // Bảo toàn tỷ giá lịch sử trừ khi đổi ví sang loại tiền tệ khác hoặc truyền tỷ giá mới
            if (!empty($data['exchange_rate'])) {
                $exchangeRate = number_format((float) $data['exchange_rate'], 8, '.', '');
            } elseif ($newWallet->currency_id !== $transaction->currency_id) {
                $exchangeRate = $this->currencyService->getRateAt($newWallet->currency_id, $primaryCurrency->id, $newDate);
            } else {
                $exchangeRate = number_format((float) $transaction->exchange_rate, 8, '.', '');
            }

            $convertedAmount = $this->currencyService->convertAmount($newAmount, $exchangeRate, $primaryCurrency);

            // 3. Áp dụng số tiền mới lên ví mới
            if ($newType === 'income') {
                $newWallet->current_balance = number_format((float) $newWallet->current_balance + (float) $newAmount, 4, '.', '');
            } else {
                $newWallet->current_balance = number_format((float) $newWallet->current_balance - (float) $newAmount, 4, '.', '');
            }
            $newWallet->version = (int) $newWallet->version + 1;
            $newWallet->save();

            // 4. Cập nhật bản ghi giao dịch
            $transaction->fill([
                'wallet_id' => $newWallet->id,
                'category_id' => $category->id,
                'currency_id' => $newWallet->currency_id,
                'type' => $newType,
                'amount' => $newAmount,
                'exchange_rate' => $exchangeRate,
                'converted_amount' => $convertedAmount,
                'transaction_date' => $newDate,
                'title' => array_key_exists('title', $data) ? $data['title'] : $transaction->title,
                'note' => array_key_exists('note', $data) ? $data['note'] : $transaction->note,
                'location' => array_key_exists('location', $data) ? $data['location'] : $transaction->location,
                'version' => (int) $transaction->version + 1,
                'synced_at' => now(),
            ]);
            $transaction->save();

            if (!empty($receiptFiles)) {
                $this->storeReceiptImages($transaction, $receiptFiles);
            }

            // 5. Đồng bộ lại ngân sách
            if ($oldType === 'expense' || $newType === 'expense') {
                $this->budgetService->recalculateForDate($user->id, $oldDate);
                if ($oldDate->format('Y-m') !== $newDate->format('Y-m')) {
                    $this->budgetService->recalculateForDate($user->id, $newDate);
                }
            }

            return $transaction->load(['wallet.currency', 'category', 'currency', 'primaryCurrency', 'images']);
        });
    }

    /**
     * Xóa mềm giao dịch và hoàn lại số dư vào ví.
     */
    public function deleteTransaction(User $user, Transaction $transaction): void
    {
        DB::transaction(function () use ($user, $transaction) {
            $wallet = Wallet::where('id', $transaction->wallet_id)->lockForUpdate()->firstOrFail();

            if ($transaction->type === 'income') {
                $wallet->current_balance = number_format((float) $wallet->current_balance - (float) $transaction->amount, 4, '.', '');
            } else {
                $wallet->current_balance = number_format((float) $wallet->current_balance + (float) $transaction->amount, 4, '.', '');
            }
            $wallet->version = (int) $wallet->version + 1;
            $wallet->save();

            $txDate = Carbon::parse($transaction->transaction_date);
            $wasExpense = $transaction->type === 'expense';

            $transaction->version = (int) $transaction->version + 1;
            $transaction->save();
            $transaction->delete();

            if ($wasExpense) {
                $this->budgetService->recalculateForDate($user->id, $txDate);
            }
        });
    }

    /**
     * Lưu các file ảnh hóa đơn đính kèm giao dịch.
     *
     * @param array<int, UploadedFile> $files
     */
    public function storeReceiptImages(Transaction $transaction, array $files): void
    {
        foreach ($files as $file) {
            if (!$file instanceof UploadedFile) {
                continue;
            }

            $path = $file->store('receipts/' . $transaction->user_id . '/' . now()->format('Y_m'), 'public');

            TransactionImage::create([
                'transaction_id' => $transaction->id,
                'image_path' => $path,
                'file_name' => $file->getClientOriginalName(),
                'mime_type' => $file->getClientMimeType() ?: 'image/jpeg',
                'file_size' => $file->getSize(),
            ]);
        }
    }

    /**
     * Xóa một ảnh hóa đơn đính kèm.
     */
    public function deleteReceiptImage(TransactionImage $image): void
    {
        if ($image->image_path && Storage::disk('public')->exists($image->image_path)) {
            Storage::disk('public')->delete($image->image_path);
        }
        $image->delete();
    }
}