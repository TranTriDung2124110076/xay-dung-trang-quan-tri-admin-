<?php

namespace App\Services;

use App\Models\Currency;
use App\Models\Role;
use App\Models\User;
use App\Models\UserDevice;
use App\Models\UserSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Nghiệp vụ xác thực: đăng ký, kiểm tra đăng nhập, cấp token Sanctum gắn với thiết bị.
 */
class AuthService
{
    /**
     * Đăng ký tài khoản mới.
     * Toàn bộ thao tác nằm trong một DB Transaction: nếu bất kỳ bước nào lỗi thì không tạo dữ liệu dở dang.
     *
     * @return array{user: User, token: string, device_uuid: string}
     */
    public function register(array $data, Request $request): array
    {
        return DB::transaction(function () use ($data, $request) {
            $currency = !empty($data['primary_currency_code'])
                ? Currency::where('code', $data['primary_currency_code'])->where('is_active', true)->firstOrFail()
                : Currency::where('is_default', true)->firstOrFail();

            $user = User::create([
                'username' => $data['username'],
                'email' => $data['email'],
                'password' => $data['password'], // Model cast "hashed" tự mã hóa Bcrypt
                'full_name' => $data['full_name'],
                'phone' => $data['phone'] ?? null,
                'primary_currency_id' => $currency->id,
                'is_active' => true,
            ]);

            // Tài khoản đăng ký từ Mobile luôn là "user". Không bao giờ cho phép tự chọn vai trò admin.
            $userRole = Role::where('slug', 'user')->firstOrFail();
            $user->roles()->attach($userRole->id, ['assigned_at' => now()]);

            UserSetting::create([
                'user_id' => $user->id,
                'language' => $data['language'] ?? app()->getLocale(),
                'theme_mode' => 'system',
            ]);

            $tokenData = $this->issueToken($user, $data, $request);

            return ['user' => $user] + $tokenData;
        });
    }

    /**
     * Kiểm tra tên đăng nhập + mật khẩu. Trả về null nếu sai (không phân biệt sai username hay sai mật khẩu
     * để tránh lộ thông tin tài khoản nào đang tồn tại).
     */
    public function findUserByCredentials(string $username, string $password): ?User
    {
        $user = User::where('username', $username)->first();

        if (!$user) {
            // Vẫn tốn một lần băm Bcrypt để thời gian phản hồi tương đương, hạn chế dò tài khoản qua thời gian
            Hash::make($password);

            return null;
        }

        return Hash::check($password, $user->password) ? $user : null;
    }

    /**
     * Cấp token Sanctum cho một thiết bị.
     * Nếu thiết bị (device_uuid) đã từng đăng nhập thì thu hồi token cũ của thiết bị đó => mỗi thiết bị chỉ giữ 1 token.
     *
     * @return array{token: string, device_uuid: string}
     */
    public function issueToken(User $user, array $deviceData, Request $request): array
    {
        $deviceUuid = $deviceData['device_uuid'] ?? (string) Str::uuid();
        $deviceName = $deviceData['device_name'] ?? __('messages.device.unknown');

        $existingDevice = UserDevice::where('user_id', $user->id)
            ->where('device_uuid', $deviceUuid)
            ->first();

        if ($existingDevice && $existingDevice->personal_access_token_id) {
            $user->tokens()->where('id', $existingDevice->personal_access_token_id)->delete();
        }

        $newToken = $user->createToken($deviceName);

        UserDevice::updateOrCreate(
            ['user_id' => $user->id, 'device_uuid' => $deviceUuid],
            [
                'device_name' => $deviceName,
                'platform' => $deviceData['platform'] ?? 'android',
                'os_version' => $deviceData['os_version'] ?? null,
                'app_version' => $deviceData['app_version'] ?? null,
                'expo_push_token' => $deviceData['expo_push_token'] ?? $existingDevice?->expo_push_token,
                'personal_access_token_id' => $newToken->accessToken->id,
                'ip_address' => $request->ip(),
                'last_active_at' => now(),
                'is_active' => true,
            ]
        );

        $user->forceFill(['last_login_at' => now()])->save();

        return [
            'token' => $newToken->plainTextToken,
            'device_uuid' => $deviceUuid,
        ];
    }

    /**
     * Thu hồi một token và đánh dấu thiết bị tương ứng không còn hoạt động.
     */
    public function revokeToken(User $user, int $tokenId): void
    {
        $user->devices()
            ->where('personal_access_token_id', $tokenId)
            ->update(['is_active' => false, 'personal_access_token_id' => null]);

        $user->tokens()->where('id', $tokenId)->delete();
    }

    /**
     * Thu hồi tất cả token, trừ token đang dùng (nếu có). Dùng sau khi đổi mật khẩu.
     */
    public function revokeAllTokens(User $user, ?int $exceptTokenId = null): void
    {
        $devices = $user->devices();
        $tokens = $user->tokens();

        if ($exceptTokenId) {
            $devices->where(function ($q) use ($exceptTokenId) {
                $q->whereNull('personal_access_token_id')
                    ->orWhere('personal_access_token_id', '!=', $exceptTokenId);
            });
            $tokens->where('id', '!=', $exceptTokenId);
        }

        $devices->update(['is_active' => false, 'personal_access_token_id' => null]);
        $tokens->delete();
    }
}
