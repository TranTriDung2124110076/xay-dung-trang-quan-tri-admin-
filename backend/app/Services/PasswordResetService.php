<?php

namespace App\Services;

use App\Mail\PasswordResetCodeMail;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;

/**
 * Quên mật khẩu bằng mã OTP 6 chữ số gửi qua email.
 *
 * - Mã được lưu dạng băm (Bcrypt) trong bảng password_reset_tokens, không lưu mã gốc.
 * - Mã hết hạn sau 15 phút.
 * - Nhập sai quá 5 lần thì mã bị hủy, phải yêu cầu mã mới (chống dò mã).
 * - Phản hồi API luôn giống nhau dù email có tồn tại hay không (chống dò email).
 */
class PasswordResetService
{
    public const CODE_TTL_MINUTES = 15;

    public const MAX_ATTEMPTS = 5;

    public function __construct(private readonly AuthService $authService)
    {
    }

    public function sendResetCode(string $email): void
    {
        $user = User::where('email', $email)->where('is_active', true)->first();

        if (!$user) {
            return;
        }

        $code = (string) random_int(100000, 999999);

        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $user->email],
            ['token' => Hash::make($code), 'created_at' => now()]
        );

        RateLimiter::clear($this->attemptKey($user->email));

        $locale = $user->setting?->language ?? app()->getLocale();

        Mail::to($user->email)
            ->locale($locale)
            ->send(new PasswordResetCodeMail($user->full_name, $code, self::CODE_TTL_MINUTES));
    }

    /**
     * Đặt lại mật khẩu. Trả về false nếu mã sai / hết hạn / bị hủy.
     */
    public function resetPassword(string $email, string $code, string $newPassword): bool
    {
        $record = DB::table('password_reset_tokens')->where('email', $email)->first();

        if (!$record) {
            return false;
        }

        $attemptKey = $this->attemptKey($email);

        if (Carbon::parse($record->created_at)->addMinutes(self::CODE_TTL_MINUTES)->isPast()) {
            DB::table('password_reset_tokens')->where('email', $email)->delete();

            return false;
        }

        if (!Hash::check($code, $record->token)) {
            RateLimiter::hit($attemptKey, self::CODE_TTL_MINUTES * 60);

            if (RateLimiter::tooManyAttempts($attemptKey, self::MAX_ATTEMPTS)) {
                DB::table('password_reset_tokens')->where('email', $email)->delete();
            }

            return false;
        }

        $user = User::where('email', $email)->first();
        if (!$user) {
            return false;
        }

        DB::transaction(function () use ($user, $newPassword, $email) {
            $user->password = $newPassword;
            $user->save();

            // Đăng xuất khỏi mọi thiết bị sau khi đặt lại mật khẩu
            $this->authService->revokeAllTokens($user);

            DB::table('password_reset_tokens')->where('email', $email)->delete();
        });

        RateLimiter::clear($attemptKey);

        return true;
    }

    private function attemptKey(string $email): string
    {
        return 'password-reset-attempts|'.strtolower($email);
    }
}
