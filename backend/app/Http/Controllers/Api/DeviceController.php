<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\UpdateCurrentDeviceRequest;
use App\Http\Resources\UserDeviceResource;
use App\Models\UserDevice;
use App\Services\AuthService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;

/**
 * Quản lý thiết bị đăng nhập: xem danh sách, cập nhật Expo Push Token, đăng xuất từ xa một thiết bị.
 */
class DeviceController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly AuthService $authService)
    {
    }

    /**
     * GET /api/v1/devices
     */
    public function index(Request $request): JsonResponse
    {
        $devices = $request->user()->devices()
            ->orderByDesc('is_active')
            ->orderByDesc('last_active_at')
            ->get();

        return $this->success(UserDeviceResource::collection($devices));
    }

    /**
     * PATCH /api/v1/devices/current - Cập nhật thông tin thiết bị đang dùng (vd: Expo Push Token)
     */
    public function updateCurrent(UpdateCurrentDeviceRequest $request): JsonResponse
    {
        $token = $request->user()->currentAccessToken();

        $device = $token instanceof PersonalAccessToken
            ? $request->user()->devices()->where('personal_access_token_id', $token->id)->first()
            : null;

        if (!$device) {
            return $this->error(__('messages.device.not_found'), 404, 'DEVICE_NOT_FOUND');
        }

        $device->fill($request->validated());
        $device->last_active_at = now();
        $device->save();

        return $this->success(new UserDeviceResource($device), __('messages.device.updated'));
    }

    /**
     * DELETE /api/v1/devices/{device} - Đăng xuất từ xa một thiết bị
     */
    public function destroy(Request $request, UserDevice $device): JsonResponse
    {
        // Policy: chỉ chủ sở hữu mới được thu hồi thiết bị của mình
        $this->authorize('delete', $device);

        if ($device->personal_access_token_id) {
            $this->authService->revokeToken($request->user(), $device->personal_access_token_id);
        } else {
            $device->update(['is_active' => false]);
        }

        return $this->success(null, __('messages.device.revoked'));
    }
}
