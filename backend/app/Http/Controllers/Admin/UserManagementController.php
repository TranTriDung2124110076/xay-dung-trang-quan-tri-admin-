<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AdminAuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class UserManagementController extends Controller
{
    public function __construct(private readonly AdminAuditService $auditService)
    {
    }

    /**
     * Trang #3: Quản lý người dùng (Tìm kiếm, lọc trạng thái, phân trang)
     */
    public function index(Request $request): View
    {
        $query = User::with(['roles', 'primaryCurrency'])
            ->withCount(['wallets', 'transactions']);

        if ($request->filled('search')) {
            $kw = '%' . trim((string) $request->string('search')) . '%';
            $query->where(function ($q) use ($kw) {
                $q->where('username', 'like', $kw)
                    ->orWhere('full_name', 'like', $kw)
                    ->orWhere('email', 'like', $kw)
                    ->orWhere('phone', 'like', $kw);
            });
        }

        if ($request->filled('status')) {
            $query->where('is_active', $request->string('status') === 'active');
        }

        $users = $query->orderBy('id')->paginate(15)->withQueryString();

        return view('admin.users.index', compact('users'));
    }

    /**
     * Trang #4: Chi tiết người dùng (Xem ví, giao dịch, thiết bị & tự động ghi nhật ký admin_logs)
     */
    public function show(User $user): View
    {
        $user->load([
            'roles',
            'primaryCurrency',
            'setting',
            'wallets.currency',
            'devices',
            'budgets.currency',
            'savingsGoals.currency',
        ]);

        $recentTransactions = $user->transactions()
            ->with(['wallet.currency', 'category', 'currency'])
            ->orderByDesc('transaction_date')
            ->limit(15)
            ->get();

        // Ghi vết vào bảng admin_logs khi Admin xem dữ liệu tài chính chi tiết của người dùng
        $this->auditService->log(
            'VIEW_USER_FINANCIAL_PROFILE',
            "Admin xem hồ sơ chi tiết, danh sách ví và giao dịch của người dùng {$user->username} (#{$user->id}).",
            'users',
            $user->id,
            $user->id
        );

        return view('admin.users.show', compact('user', 'recentTransactions'));
    }

    /**
     * Khóa hoặc Mở khóa tài khoản người dùng (Kèm ghi vết old_values / new_values vào admin_logs)
     */
    public function toggleStatus(Request $request, User $user): RedirectResponse
    {
        if ($user->id === $request->user()->id) {
            return back()->with('error', 'Bạn không thể tự khóa tài khoản Quản trị viên đang đăng nhập.');
        }

        $oldStatus = $user->is_active;
        $newStatus = !$oldStatus;
        $reason = $request->input('locked_reason', $newStatus ? null : 'Vi phạm quy định sử dụng hệ thống');

        $user->update([
            'is_active' => $newStatus,
            'locked_reason' => $newStatus ? null : $reason,
        ]);

        // Nếu khóa tài khoản, thu hồi toàn bộ Sanctum Token đang hoạt động của người dùng đó
        if (!$newStatus) {
            $user->tokens()->delete();
            $user->devices()->update(['is_active' => false, 'personal_access_token_id' => null]);
        }

        $actionCode = $newStatus ? 'UNLOCK_USER_ACCOUNT' : 'LOCK_USER_ACCOUNT';
        $actionDesc = $newStatus
            ? "Mở khóa tài khoản người dùng {$user->username} (#{$user->id})."
            : "Khóa tài khoản người dùng {$user->username} (#{$user->id}). Lý do: {$reason}";

        $this->auditService->log(
            $actionCode,
            $actionDesc,
            'users',
            $user->id,
            $user->id,
            ['is_active' => $oldStatus],
            ['is_active' => $newStatus, 'locked_reason' => $user->locked_reason]
        );

        return back()->with('success', $actionDesc);
    }
}