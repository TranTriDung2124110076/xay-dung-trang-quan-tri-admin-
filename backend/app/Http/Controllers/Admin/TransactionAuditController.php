<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use App\Services\AdminAuditService;
use Illuminate\Http\Request;
use Illuminate\View\View;

/**
 * Controller cho phép Admin xem danh sách và chi tiết giao dịch của người dùng.
 * Quy tắc Phần 3:
 *  - Admin được phép xem giao dịch nhưng KHÔNG mặc định được quyền sửa hoặc xóa giao dịch cá nhân.
 *  - Mọi hành động xem dữ liệu tài chính của người dùng từ Website Admin phải được ghi lại trong bảng admin_logs.
 */
class TransactionAuditController extends Controller
{
    public function __construct(private readonly AdminAuditService $auditService)
    {
    }

    /**
     * Trang #5: Danh sách giao dịch toàn hệ thống (Có tìm kiếm, bộ lọc & ghi admin_logs)
     */
    public function index(Request $request): View
    {
        $query = Transaction::with(['user', 'wallet.currency', 'category', 'currency']);

        if ($request->filled('user_id')) {
            $query->where('user_id', $request->integer('user_id'));
        }
        if ($request->filled('type')) {
            $query->where('type', $request->string('type'));
        }
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }
        if ($request->filled('search')) {
            $kw = '%' . trim((string) $request->string('search')) . '%';
            $query->where(function ($q) use ($kw) {
                $q->where('title', 'like', $kw)
                    ->orWhere('note', 'like', $kw)
                    ->orWhere('uuid', 'like', $kw);
            });
        }

        $transactions = $query->orderByDesc('transaction_date')->orderByDesc('id')->paginate(15)->withQueryString();
        $users = User::orderBy('username')->get(['id', 'username', 'full_name']);
        $categories = Category::orderBy('type')->orderBy('name')->get(['id', 'name', 'type']);

        // Ghi vết vào bảng admin_logs
        $targetUserId = $request->filled('user_id') ? $request->integer('user_id') : null;
        $this->auditService->log(
            'VIEW_USER_TRANSACTIONS_LIST',
            'Admin tra cứu danh sách giao dịch người dùng trên Website Admin.',
            'transactions',
            null,
            $targetUserId
        );

        return view('admin.transactions.index', compact('transactions', 'users', 'categories'));
    }

    /**
     * Trang #6: Chi tiết giao dịch (Chỉ xem - Read-only Audit & ghi admin_logs)
     */
    public function show(Transaction $transaction): View
    {
        $transaction->load(['user', 'wallet.currency', 'category', 'currency', 'primaryCurrency', 'images']);

        $this->auditService->log(
            'VIEW_TRANSACTION_DETAIL',
            "Admin xem chi tiết giao dịch #{$transaction->id} (UUID: {$transaction->uuid}) của người dùng {$transaction->user?->username}.",
            'transactions',
            $transaction->id,
            $transaction->user_id
        );

        return view('admin.transactions.show', compact('transaction'));
    }
}