<?php

use App\Http\Controllers\Admin\AdminAuthController;
use App\Http\Controllers\Admin\AdminLogController;
use App\Http\Controllers\Admin\CurrencyManagementController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ExchangeRateController;
use App\Http\Controllers\Admin\SystemCategoryController;
use App\Http\Controllers\Admin\SystemReportController;
use App\Http\Controllers\Admin\SystemSettingController;
use App\Http\Controllers\Admin\TransactionAuditController;
use App\Http\Controllers\Admin\UserManagementController;
use Illuminate\Support\Facades\Route;

// Điều hướng trang gốc về trang Quản trị Admin
Route::get('/', fn () => redirect()->route('admin.dashboard'));
Route::get('/admin', fn () => redirect()->route('admin.login'))->name('admin.root');

Route::prefix('admin')->name('admin.')->group(function () {
    // Chuyển đổi chế độ ngôn ngữ hiển thị (vi / en)
    Route::get('/locale/{locale}', [AdminAuthController::class, 'switchLocale'])->name('locale');

    // 1. Trang Đăng nhập Admin
    Route::get('/login', [AdminAuthController::class, 'showLoginForm'])->name('login');
    Route::post('/login', [AdminAuthController::class, 'login'])->name('login.submit');
    Route::post('/logout', [AdminAuthController::class, 'logout'])->name('logout');

    // Nhóm các trang quản trị yêu cầu đăng nhập + tài khoản active + quyền Admin
    Route::middleware(['auth', 'active', 'admin'])->group(function () {
        // 2. Trang Dashboard
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        // 3 & 4. Quản lý người dùng & Chi tiết người dùng
        Route::get('/users', [UserManagementController::class, 'index'])->name('users.index');
        Route::get('/users/{user}', [UserManagementController::class, 'show'])->name('users.show');
        Route::patch('/users/{user}/toggle-status', [UserManagementController::class, 'toggleStatus'])->name('users.toggle-status');

        // 5 & 6. Danh sách giao dịch & Chi tiết giao dịch (Chế độ Kiểm toán Read-Only + ghi admin_logs)
        Route::get('/transactions', [TransactionAuditController::class, 'index'])->name('transactions.index');
        Route::get('/transactions/{transaction}', [TransactionAuditController::class, 'show'])->name('transactions.show');

        // 7. Quản lý danh mục hệ thống
        Route::get('/categories', [SystemCategoryController::class, 'index'])->name('categories.index');
        Route::post('/categories', [SystemCategoryController::class, 'store'])->name('categories.store');
        Route::put('/categories/{category}', [SystemCategoryController::class, 'update'])->name('categories.update');
        Route::delete('/categories/{category}', [SystemCategoryController::class, 'destroy'])->name('categories.destroy');

        // 8. Quản lý tiền tệ
        Route::get('/currencies', [CurrencyManagementController::class, 'index'])->name('currencies.index');
        Route::post('/currencies', [CurrencyManagementController::class, 'store'])->name('currencies.store');
        Route::put('/currencies/{currency}', [CurrencyManagementController::class, 'update'])->name('currencies.update');

        // 9. Quản lý tỷ giá
        Route::get('/exchange-rates', [ExchangeRateController::class, 'index'])->name('exchange-rates.index');
        Route::post('/exchange-rates', [ExchangeRateController::class, 'store'])->name('exchange-rates.store');

        // 10. Thống kê hệ thống
        Route::get('/statistics', [SystemReportController::class, 'index'])->name('statistics.index');

        // 11. Nhật ký hoạt động Admin (admin_logs)
        Route::get('/logs', [AdminLogController::class, 'index'])->name('logs.index');

        // 12. Cài đặt hệ thống
        Route::get('/settings', [SystemSettingController::class, 'index'])->name('settings.index');
        Route::put('/settings', [SystemSettingController::class, 'update'])->name('settings.update');
    });
});