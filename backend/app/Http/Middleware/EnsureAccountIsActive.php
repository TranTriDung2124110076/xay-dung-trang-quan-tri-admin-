<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Sanctum\PersonalAccessToken;
use Symfony\Component\HttpFoundation\Response;

/**
 * Chặn tài khoản đã bị Admin khóa (users.is_active = false).
 * Khi phát hiện tài khoản bị khóa, token hiện tại bị thu hồi để thiết bị buộc phải đăng xuất.
 */
class EnsureAccountIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && !$user->is_active) {
            $token = $user->currentAccessToken();
            if ($token instanceof PersonalAccessToken) {
                $user->devices()
                    ->where('personal_access_token_id', $token->id)
                    ->update(['is_active' => false, 'personal_access_token_id' => null]);
                $token->delete();
            }

            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json([
                    'success' => false,
                    'code' => 'ACCOUNT_LOCKED',
                    'message' => __('messages.auth.account_locked'),
                ], 403);
            }

            Auth::guard('web')->logout();
            abort(403, __('messages.auth.account_locked'));
        }

        return $next($request);
    }
}
