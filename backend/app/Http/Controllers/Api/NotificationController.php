<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\NotificationResource;
use App\Models\Notification;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    use ApiResponse;

    /**
     * GET /api/v1/notifications - Danh sách thông báo & số lượng chưa đọc
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Notification::where('user_id', $user->id);

        if ($request->has('is_read')) {
            $query->where('is_read', $request->boolean('is_read'));
        }

        if ($request->filled('type')) {
            $query->where('type', $request->string('type'));
        }

        $items = $query->orderByDesc('created_at')->orderByDesc('id')->limit(100)->get();
        $unreadCount = Notification::where('user_id', $user->id)->where('is_read', false)->count();

        return $this->success([
            'unread_count' => $unreadCount,
            'items' => NotificationResource::collection($items),
        ]);
    }

    /**
     * PATCH /api/v1/notifications/{notification}/read - Đánh dấu đã đọc 1 thông báo
     */
    public function markAsRead(Notification $notification): JsonResponse
    {
        $this->authorize('update', $notification);

        $notification->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return $this->success(new NotificationResource($notification), __('messages.notification.marked_read'));
    }

    /**
     * POST /api/v1/notifications/read-all - Đánh dấu đã đọc tất cả thông báo
     */
    public function markAllAsRead(Request $request): JsonResponse
    {
        Notification::where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);

        return $this->success(null, __('messages.notification.all_marked_read'));
    }

    /**
     * DELETE /api/v1/notifications/{notification}
     */
    public function destroy(Notification $notification): JsonResponse
    {
        $this->authorize('delete', $notification);

        $notification->delete();

        return $this->success(null, __('messages.notification.deleted'));
    }
}