<?php

use App\Http\Controllers\Api\AiInsightController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BudgetController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CurrencyController;
use App\Http\Controllers\Api\DeviceController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\PasswordController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\RecurringTransactionController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\SavingsGoalController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Controllers\Api\SyncController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\WalletController;
use App\Http\Controllers\Api\WalletTransferController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| SmartExpense RESTful API Routes (/api/v1/*)
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {
    // 1. Nhóm API Công khai (Public Endpoints)
    Route::prefix('auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:register');
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
        Route::post('/forgot-password', [PasswordController::class, 'forgot'])->middleware('throttle:password-reset');
        Route::post('/reset-password', [PasswordController::class, 'reset'])->middleware('throttle:password-reset');
    });

    // Danh sách tiền tệ có thể truy cập ngay trên màn hình Đăng ký
    Route::get('/currencies', [CurrencyController::class, 'index']);

    // Trạng thái kết nối hệ thống MySQL thời gian thực cho màn hình Chào mừng
    Route::get('/system-status', function () {
        return response()->json([
            'success' => true,
            'data' => [
                'status' => 'online',
                'database' => config('database.default'),
                'currencies_count' => \App\Models\Currency::where('is_active', true)->count(),
                'system_categories_count' => \App\Models\Category::where('is_system', true)->count(),
                'exchange_rates_count' => \App\Models\ExchangeRate::count(),
                'server_time' => now()->toIso8601String(),
            ],
        ]);
    });

    // 2. Nhóm API yêu cầu xác thực Sanctum & tài khoản đang hoạt động (active)
    Route::middleware(['auth:sanctum', 'active'])->group(function () {
        // Xác thực & Mật khẩu
        Route::prefix('auth')->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
            Route::put('/password', [PasswordController::class, 'change']);
        });

        // Hồ sơ cá nhân & Ảnh đại diện
        Route::put('/profile', [ProfileController::class, 'update']);
        Route::post('/profile/avatar', [ProfileController::class, 'uploadAvatar']);
        Route::delete('/profile/avatar', [ProfileController::class, 'deleteAvatar']);

        // Trợ lý Phân tích Tài chính AI (tính toán trực tiếp từ MySQL thật)
        Route::get('/ai/insights', [AiInsightController::class, 'insights']);
        Route::post('/ai/ask', [AiInsightController::class, 'ask']);

        // Cài đặt cá nhân (Ngôn ngữ vi/en, Light/Dark mode, nhắc nhở, đồng bộ)
        Route::get('/settings', [SettingController::class, 'show']);
        Route::put('/settings', [SettingController::class, 'update']);

        // Thiết bị đăng nhập
        Route::get('/devices', [DeviceController::class, 'index']);
        Route::patch('/devices/current', [DeviceController::class, 'updateCurrent']);
        Route::delete('/devices/{device}', [DeviceController::class, 'destroy']);

        // Đa tiền tệ & Tỷ giá
        Route::get('/currencies/convert', [CurrencyController::class, 'convert']);
        Route::get('/exchange-rates', [CurrencyController::class, 'rates']);
        Route::post('/exchange-rates', [CurrencyController::class, 'upsertRate']);

        // Quản lý Ví tiền
        Route::apiResource('wallets', WalletController::class);

        // Quản lý Danh mục
        Route::apiResource('categories', CategoryController::class);

        // Quản lý Giao dịch Thu/Chi & Ảnh hóa đơn
        Route::apiResource('transactions', TransactionController::class);
        Route::post('/transactions/{transaction}/images', [TransactionController::class, 'uploadImages']);
        Route::delete('/transaction-images/{image}', [TransactionController::class, 'destroyImage']);

        // Chuyển tiền liên ví
        Route::apiResource('wallet-transfers', WalletTransferController::class)
            ->only(['index', 'store', 'show', 'destroy']);

        // Quản lý Ngân sách
        Route::apiResource('budgets', BudgetController::class);

        // Mục tiêu tiết kiệm & Lịch sử đóng góp
        Route::apiResource('savings-goals', SavingsGoalController::class);
        Route::post('/savings-goals/{savings_goal}/contributions', [SavingsGoalController::class, 'storeContribution']);
        Route::delete('/savings-contributions/{contribution}', [SavingsGoalController::class, 'destroyContribution']);

        // Giao dịch định kỳ
        Route::post('/recurring-transactions/check-due', [RecurringTransactionController::class, 'checkDue']);
        Route::post('/recurring-transactions/{recurring_transaction}/record', [RecurringTransactionController::class, 'recordOccurrence']);
        Route::apiResource('recurring-transactions', RecurringTransactionController::class);

        // Thông báo
        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
        Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
        Route::delete('/notifications/{notification}', [NotificationController::class, 'destroy']);

        // Thống kê, Biểu đồ & Xuất Báo cáo PDF
        Route::get('/reports/overview', [ReportController::class, 'overview']);
        Route::get('/reports/monthly-export', [ReportController::class, 'monthlyExport']);

        // Đồng bộ Ngoại tuyến (Offline Sync Engine)
        Route::prefix('sync')->group(function () {
            Route::post('/push', [SyncController::class, 'push']);
            Route::get('/pull', [SyncController::class, 'pull']);
            Route::get('/status', [SyncController::class, 'status']);
            Route::post('/resolve-conflict', [SyncController::class, 'resolveConflict']);
        });

        // 3. Nhóm API dành riêng cho Admin
        Route::prefix('admin')->middleware('admin')->group(function () {
            Route::get('/ping', function () {
                return response()->json([
                    'success' => true,
                    'message' => __('messages.auth.login_success'),
                    'data' => ['role' => 'admin'],
                ]);
            });
        });
    });
});