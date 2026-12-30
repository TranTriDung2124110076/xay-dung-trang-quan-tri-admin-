<?php

namespace App\Services;

use App\Models\AdminLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Dịch vụ ghi Nhật ký Kiểm toán Admin (admin_logs).
 * Quy tắc bắt buộc: Mọi hành động xem hoặc thay đổi dữ liệu tài chính/tài khoản của người dùng
 * từ Website Admin đều phải được ghi lại đầy đủ trong bảng admin_logs.
 */
class AdminAuditService
{
    public function log(
        string $action,
        string $description,
        ?string $targetTable = null,
        string|int|null $targetRecordId = null,
        ?int $targetUserId = null,
        ?array $oldValues = null,
        ?array $newValues = null,
        ?Request $request = null
    ): AdminLog {
        $req = $request ?: request();
        $adminId = Auth::id();

        return AdminLog::create([
            'admin_id' => $adminId,
            'target_user_id' => $targetUserId,
            'action' => $action,
            'target_table' => $targetTable,
            'target_record_id' => $targetRecordId !== null ? (string) $targetRecordId : null,
            'description' => $description,
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'ip_address' => $req?->ip(),
            'user_agent' => substr((string) $req?->userAgent(), 0, 250),
            'created_at' => now(),
        ]);
    }
}