<?php

namespace App\Http\Requests\Auth;

use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

/**
 * Các luật kiểm tra dùng chung cho thông tin thiết bị và mật khẩu.
 */
trait AuthRules
{
    /**
     * Thông tin thiết bị gửi kèm khi đăng nhập/đăng ký để phục vụ "Quản lý thiết bị đăng nhập".
     */
    protected function deviceRules(): array
    {
        return [
            'device_uuid' => ['nullable', 'string', 'max:100'],
            'device_name' => ['nullable', 'string', 'max:150'],
            'platform' => ['nullable', Rule::in(['android', 'ios', 'web'])],
            'os_version' => ['nullable', 'string', 'max:50'],
            'app_version' => ['nullable', 'string', 'max:30'],
            'expo_push_token' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * Mật khẩu mạnh: tối thiểu 8 ký tự, có chữ hoa, chữ thường và chữ số.
     */
    protected function strongPassword(): Password
    {
        return Password::min(8)->letters()->mixedCase()->numbers();
    }
}
