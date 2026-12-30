<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\UpdateSettingsRequest;
use App\Http\Resources\UserSettingResource;
use App\Models\UserSetting;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Cài đặt cá nhân: chế độ chọn ngôn ngữ (vi/en), giao diện Sáng/Tối/Theo hệ thống, nhắc nhở, đồng bộ.
 */
class SettingController extends Controller
{
    use ApiResponse;

    /**
     * GET /api/v1/settings
     */
    public function show(Request $request): JsonResponse
    {
        return $this->success(new UserSettingResource($this->settingsOf($request)));
    }

    /**
     * PUT /api/v1/settings
     */
    public function update(UpdateSettingsRequest $request): JsonResponse
    {
        $settings = $this->settingsOf($request);
        $data = $request->validated();

        if (isset($data['daily_reminder_time'])) {
            $data['daily_reminder_time'] .= ':00';
        }

        $settings->fill($data)->save();

        // Phản hồi ngay bằng ngôn ngữ mới mà người dùng vừa chọn
        app()->setLocale($settings->language);

        return $this->success(new UserSettingResource($settings), __('messages.settings.updated'));
    }

    /**
     * Tài khoản cũ có thể chưa có dòng user_settings => tự tạo với giá trị mặc định.
     */
    private function settingsOf(Request $request): UserSetting
    {
        return UserSetting::firstOrCreate(
            ['user_id' => $request->user()->id],
            ['language' => app()->getLocale(), 'theme_mode' => 'system']
        );
    }
}
