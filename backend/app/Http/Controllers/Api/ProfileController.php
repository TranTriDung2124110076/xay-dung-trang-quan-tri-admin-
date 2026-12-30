<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Http\Requests\Profile\UploadAvatarRequest;
use App\Http\Resources\UserResource;
use App\Models\Currency;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    use ApiResponse;

    /**
     * PUT /api/v1/profile - Cập nhật thông tin cá nhân
     */
    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validated();

        if (isset($data['primary_currency_code'])) {
            $data['primary_currency_id'] = Currency::where('code', $data['primary_currency_code'])->value('id');
            unset($data['primary_currency_code']);
        }

        $user->fill($data)->save();

        return $this->success(
            new UserResource($user->load(['roles', 'setting', 'primaryCurrency'])),
            __('messages.profile.updated')
        );
    }

    /**
     * POST /api/v1/profile/avatar - Cập nhật ảnh đại diện (multipart/form-data, field "avatar")
     */
    public function uploadAvatar(UploadAvatarRequest $request): JsonResponse
    {
        $user = $request->user();
        $disk = Storage::disk('public');

        // Tên file ngẫu nhiên theo UUID người dùng, không dùng tên gốc do client gửi (tránh path traversal)
        $path = $request->file('avatar')->store('avatars/'.$user->uuid, 'public');

        $oldPath = $user->avatar_url;
        $user->forceFill(['avatar_url' => $path])->save();

        if ($oldPath && $oldPath !== $path && $disk->exists($oldPath)) {
            $disk->delete($oldPath);
        }

        return $this->success(
            new UserResource($user->load(['roles', 'setting', 'primaryCurrency'])),
            __('messages.profile.avatar_updated')
        );
    }

    /**
     * DELETE /api/v1/profile/avatar - Xóa ảnh đại diện
     */
    public function deleteAvatar(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->avatar_url && Storage::disk('public')->exists($user->avatar_url)) {
            Storage::disk('public')->delete($user->avatar_url);
        }

        $user->forceFill(['avatar_url' => null])->save();

        return $this->success(
            new UserResource($user->load(['roles', 'setting', 'primaryCurrency'])),
            __('messages.profile.avatar_deleted')
        );
    }
}
