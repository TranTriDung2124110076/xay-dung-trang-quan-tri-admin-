<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Sync\PushSyncRequest;
use App\Models\SyncLog;
use App\Services\SyncService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SyncController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly SyncService $syncService)
    {
    }

    /**
     * POST /api/v1/sync/push - Đồng bộ hàng đợi thao tác ngoại tuyến từ Mobile lên Server
     */
    public function push(PushSyncRequest $request): JsonResponse
    {
        $data = $request->validated();
        $results = $this->syncService->pushBatch(
            $request->user(),
            $data['device_uuid'],
            $data['items']
        );

        $hasConflict = collect($results)->contains('status', 'conflict');

        return $this->success([
            'server_time' => now()->toIso8601String(),
            'has_conflicts' => $hasConflict,
            'results' => $results,
        ], $hasConflict ? __('messages.sync.completed_with_conflicts') : __('messages.sync.completed'));
    }

    /**
     * GET /api/v1/sync/pull - Tải dữ liệu mới/cập nhật từ Server về SQLite cục bộ
     */
    public function pull(Request $request): JsonResponse
    {
        $changes = $this->syncService->pullChanges(
            $request->user(),
            $request->input('since')
        );

        return $this->success($changes);
    }

    /**
     * GET /api/v1/sync/status - Xem trạng thái đồng bộ và danh sách các bản ghi đang bị xung đột (conflict)
     */
    public function status(Request $request): JsonResponse
    {
        $user = $request->user();

        $conflicts = SyncLog::where('user_id', $user->id)
            ->where('status', 'conflict')
            ->orderByDesc('processed_at')
            ->get();

        $recentLogs = SyncLog::where('user_id', $user->id)
            ->orderByDesc('processed_at')
            ->limit(20)
            ->get();

        return $this->success([
            'pending_conflicts_count' => $conflicts->count(),
            'conflicts' => $conflicts,
            'recent_logs' => $recentLogs,
        ]);
    }

    /**
     * POST /api/v1/sync/resolve-conflict - Giải quyết xung đột dữ liệu (keep_client hoặc keep_server)
     */
    public function resolveConflict(Request $request): JsonResponse
    {
        $data = $request->validate([
            'sync_log_id' => ['required', 'integer', 'exists:sync_logs,id'],
            'resolution' => ['required', Rule::in(['keep_client', 'keep_server'])],
        ]);

        $syncLog = SyncLog::where('id', $data['sync_log_id'])
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $resolved = $this->syncService->resolveConflict($request->user(), $syncLog, $data['resolution']);

        return $this->success($resolved, __('messages.sync.conflict_resolved'));
    }
}