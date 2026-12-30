<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Chỉ cho phép tài khoản có vai trò "admin" đi qua.
 * Kiểm tra quyền được thực hiện ở Backend, không chỉ ẩn nút trên giao diện.
 */
class EnsureUserIsAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user || !$user->isAdmin()) {
            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json([
                    'success' => false,
                    'code' => 'FORBIDDEN_ADMIN_ONLY',
                    'message' => __('messages.auth.admin_only'),
                ], 403);
            }

            abort(403, __('messages.auth.admin_only'));
        }

        return $next($request);
    }
}
