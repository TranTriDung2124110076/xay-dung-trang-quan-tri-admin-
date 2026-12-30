<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\AdminAuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\View\View;

class AdminAuthController extends Controller
{
    public function __construct(private readonly AdminAuditService $auditService)
    {
    }

    /**
     * Trang #1: Đăng nhập Admin
     */
    public function showLoginForm(): View|RedirectResponse
    {
        if (Auth::check() && Auth::user()->isAdmin()) {
            return redirect()->route('admin.dashboard');
        }

        return view('admin.auth.login');
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        if (Auth::attempt(['username' => $credentials['username'], 'password' => $credentials['password']], $request->boolean('remember'))) {
            $request->session()->regenerate();
            $user = Auth::user();

            if (!$user->is_active) {
                Auth::logout();
                return back()->withErrors(['username' => 'Tài khoản quản trị viên này đã bị khóa.']);
            }

            if (!$user->isAdmin()) {
                Auth::logout();
                return back()->withErrors(['username' => 'Tài khoản của bạn không có quyền Quản trị viên (Admin).']);
            }

            $user->forceFill(['last_login_at' => now()])->save();
            $this->auditService->log('ADMIN_LOGIN', "Quản trị viên {$user->username} đăng nhập vào Website Admin.", 'users', $user->id);

            return redirect()->intended(route('admin.dashboard'));
        }

        return back()->withErrors([
            'username' => 'Tên đăng nhập hoặc mật khẩu không chính xác.',
        ])->onlyInput('username');
    }

    public function logout(Request $request): RedirectResponse
    {
        if (Auth::check()) {
            $user = Auth::user();
            $this->auditService->log('ADMIN_LOGOUT', "Quản trị viên {$user->username} đăng xuất khỏi Website Admin.", 'users', $user->id);
        }

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('admin.login');
    }

    /**
     * Chuyển đổi ngôn ngữ hiển thị trên Website Admin (Tiếng Việt vi <-> Tiếng Anh en)
     */
    public function switchLocale(Request $request, string $locale): RedirectResponse
    {
        if (in_array($locale, ['vi', 'en'], true)) {
            $request->session()->put('locale', $locale);
            if (Auth::check() && Auth::user()->setting) {
                Auth::user()->setting->update(['language' => $locale]);
            }
        }

        return back();
    }
}