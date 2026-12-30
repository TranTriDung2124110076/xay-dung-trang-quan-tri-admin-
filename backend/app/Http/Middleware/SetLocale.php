<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Middleware xác định ngôn ngữ cho mỗi request (chế độ chọn ngôn ngữ vi / en).
 *
 * Thứ tự ưu tiên:
 *  1. Header "X-Locale" do Mobile App gửi lên (người dùng vừa chọn trong màn hình Cài đặt).
 *  2. Ngôn ngữ lưu trong session (Website Admin).
 *  3. Ngôn ngữ trong user_settings.language của người dùng đã đăng nhập.
 *  4. Header "Accept-Language" của trình duyệt / hệ điều hành.
 *  5. Ngôn ngữ mặc định cấu hình trong APP_LOCALE (vi).
 */
class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $supported = config('app.supported_locales', ['vi', 'en']);
        $locale = $this->resolveLocale($request, $supported);

        app()->setLocale($locale);
        Carbon::setLocale($locale);

        $response = $next($request);
        $response->headers->set('Content-Language', app()->getLocale());

        return $response;
    }

    private function resolveLocale(Request $request, array $supported): string
    {
        // 1. Header X-Locale
        $headerLocale = strtolower((string) $request->header('X-Locale'));
        if (in_array($headerLocale, $supported, true)) {
            return $headerLocale;
        }

        // 2. Session (chỉ có ở nhóm route web)
        if ($request->hasSession()) {
            $sessionLocale = $request->session()->get('locale');
            if (in_array($sessionLocale, $supported, true)) {
                return $sessionLocale;
            }
        }

        // 3. Cài đặt của người dùng đã đăng nhập (session guard hoặc Sanctum token)
        $user = $request->user() ?: Auth::guard('sanctum')->user();
        $userLocale = $user?->setting?->language;
        if (in_array($userLocale, $supported, true)) {
            return $userLocale;
        }

        // 4. Accept-Language
        $preferred = $request->getPreferredLanguage($supported);
        if ($preferred && $request->hasHeader('Accept-Language')) {
            return $preferred;
        }

        // 5. Mặc định
        return config('app.locale', 'vi');
    }
}
