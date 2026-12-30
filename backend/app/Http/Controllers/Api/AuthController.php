<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly AuthService $authService)
    {
    }

    /**
     * POST /api/v1/auth/register
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $result = $this->authService->register($request->validated(), $request);
        $user = $result['user']->load(['roles', 'setting', 'primaryCurrency']);

        // Trả lời bằng ngôn ngữ người dùng vừa chọn khi đăng ký
        app()->setLocale($user->setting->language);

        return $this->success([
            'user' => new UserResource($user),
            'token' => $result['token'],
            'token_type' => 'Bearer',
            'device_uuid' => $result['device_uuid'],
        ], __('messages.auth.register_success'), 201);
    }

    /**
     * POST /api/v1/auth/login - Đăng nhập bằng tên đăng nhập + mật khẩu
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $data = $request->validated();
        $user = $this->authService->findUserByCredentials($data['username'], $data['password']);

        if (!$user) {
            throw ValidationException::withMessages([
                'username' => [__('messages.auth.invalid_credentials')],
            ]);
        }

        if (!$user->is_active) {
            return $this->error(__('messages.auth.account_locked'), 403, 'ACCOUNT_LOCKED');
        }

        $tokenData = $this->authService->issueToken($user, $data, $request);
        $user->load(['roles', 'setting', 'primaryCurrency']);

        if ($user->setting) {
            app()->setLocale($user->setting->language);
        }

        return $this->success([
            'user' => new UserResource($user),
            'token' => $tokenData['token'],
            'token_type' => 'Bearer',
            'device_uuid' => $tokenData['device_uuid'],
        ], __('messages.auth.login_success'));
    }

    /**
     * GET /api/v1/auth/me - Thông tin tài khoản đang đăng nhập
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load(['roles', 'setting', 'primaryCurrency']);

        return $this->success(new UserResource($user));
    }

    /**
     * POST /api/v1/auth/logout - Thu hồi token của thiết bị hiện tại
     */
    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        $token = $user->currentAccessToken();

        if ($token instanceof PersonalAccessToken) {
            $this->authService->revokeToken($user, $token->id);
        }

        return $this->success(null, __('messages.auth.logout_success'));
    }
}
