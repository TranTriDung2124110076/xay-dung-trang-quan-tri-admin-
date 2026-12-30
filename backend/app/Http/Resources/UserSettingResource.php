<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\UserSetting
 */
class UserSettingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'theme_mode' => $this->theme_mode,
            'language' => $this->language,
            'daily_reminder_enabled' => $this->daily_reminder_enabled,
            // Cột TIME lưu dạng HH:MM:SS, trả về HH:MM cho Mobile dễ hiển thị
            'daily_reminder_time' => $this->daily_reminder_time ? substr((string) $this->daily_reminder_time, 0, 5) : null,
            'budget_alert_enabled' => $this->budget_alert_enabled,
            'budget_warning_threshold' => $this->budget_warning_threshold,
            'auto_sync_enabled' => $this->auto_sync_enabled,
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
