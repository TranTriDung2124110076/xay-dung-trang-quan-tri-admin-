<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ChangePasswordRequest;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Services\AuthService;
use App\Services\PasswordResetService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\PersonalAccessToken;

class PasswordController extends Controller
{
    use ApiResponse;

    public function __construct(
        private readonly AuthService $authService,
        private readonly PasswordResetService $passwordResetService,
    ) {
    }

    /**
     * PUT /api/v1/auth/password - Đổi mật khẩu (yêu cầu nhập đúng mật khẩu hiện tại)
     */
    public function change(ChangePasswordRequest $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validated();

        if (!Hash::check($data['current_password'], $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => [__('messages.password.current_incorrect')],
            ]);
        }

        $user->password = $data['password'];
        $user->save();

        // Bảo mật: đăng xuất tất cả thiết bị khác, giữ lại thiết bị đang thao tác
        $currentToken = $user->currentAccessToken();
        $this->authService->revokeAllTokens(
            $user,
            $currentToken instanceof PersonalAccessToken ? $currentToken->id : null
        );

        return $this->success(null, __('messages.password.changed'));
    }

    /**
     * POST /api/v1/auth/forgot-password - Gửi mã OTP khôi phục mật khẩu qua email
     */
    public function forgot(ForgotPasswordRequest $request): JsonResponse
    {
        $this->passwordResetService->sendResetCode($request->validated('email'));

        // Luôn trả cùng một thông báo, không tiết lộ email có tồn tại hay không
        return $this->success(null, __('messages.password.reset_code_sent'));
    }

    /**
     * POST /api/v1/auth/reset-password - Đặt lại mật khẩu bằng mã OTP
     */
    public function reset(ResetPasswordRequest $request): JsonResponse
    {
        $data = $request->validated();

        $ok = $this->passwordResetService->resetPassword($data['email'], $data['code'], $data['password']);

        if (!$ok) {
            throw ValidationException::withMessages([
                'code' => [__('messages.password.reset_code_invalid')],
            ]);
        }

        return $this->success(null, __('messages.password.reset_success'));
    }
}
