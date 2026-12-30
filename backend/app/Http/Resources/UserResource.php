<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Thông tin tài khoản trả về cho Mobile. Không bao giờ trả về mật khẩu hay remember_token.
 *
 * @mixin \App\Models\User
 */
class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'uuid' => $this->uuid,
            'username' => $this->username,
            'email' => $this->email,
            'full_name' => $this->full_name,
            'phone' => $this->phone,
            // asset() dùng host của request hiện tại => điện thoại thật trong mạng LAN vẫn tải được ảnh
            'avatar_url' => $this->avatar_url ? asset('storage/'.$this->avatar_url) : null,
            'is_active' => $this->is_active,
            'roles' => $this->whenLoaded('roles', fn () => $this->roles->pluck('slug')->values()),
            'is_admin' => $this->whenLoaded('roles', fn () => $this->roles->contains('slug', 'admin')),
            'primary_currency' => new CurrencyResource($this->whenLoaded('primaryCurrency')),
            'settings' => new UserSettingResource($this->whenLoaded('setting')),
            'last_login_at' => $this->last_login_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
