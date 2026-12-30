<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\UserDevice
 */
class UserDeviceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $currentTokenId = $request->user()?->currentAccessToken()?->id;

        return [
            'id' => $this->id,
            'device_uuid' => $this->device_uuid,
            'device_name' => $this->device_name,
            'platform' => $this->platform,
            'os_version' => $this->os_version,
            'app_version' => $this->app_version,
            'ip_address' => $this->ip_address,
            'is_active' => $this->is_active,
            // Đánh dấu thiết bị đang dùng để Mobile không cho tự thu hồi nhầm
            'is_current' => $currentTokenId !== null && (int) $this->personal_access_token_id === (int) $currentTokenId,
            'last_active_at' => $this->last_active_at?->toIso8601String(),
            'last_sync_at' => $this->last_sync_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
