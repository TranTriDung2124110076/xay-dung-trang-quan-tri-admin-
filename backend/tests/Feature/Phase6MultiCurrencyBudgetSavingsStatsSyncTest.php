<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Currency;
use App\Models\Notification;
use App\Models\Transaction;
use App\Models\User;
use App\Models\Wallet;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Str;
use Tests\TestCase;

class Phase6MultiCurrencyBudgetSavingsStatsSyncTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();

        if (User::count() === 0) {
            $this->seed(DatabaseSeeder::class);
        }
    }

    /**
     * 1. Kiểm tra tỷ giá lịch sử: Khi cập nhật tỷ giá USD -> VND mới (26,000),
     * giao dịch USD cũ trong quá khứ vẫn giữ nguyên tỷ giá lịch sử (25,400) và converted_amount cũ (1,270,000).
     */
    public function test_historical_exchange_rate_is_immutable_when_system_rate_changes(): void
    {
        $student = User::where('username', 'trantridung')->firstOrFail();
        $usdCurrency = Currency::where('code', 'USD')->firstOrFail();
        $vndCurrency = Currency::where('code', 'VND')->firstOrFail();

        // Lấy giao dịch 50 USD đã seed với tỷ giá lịch sử 25,400 VND/USD
        $historicalTx = Transaction::where('user_id', $student->id)
            ->where('currency_id', $usdCurrency->id)
            ->firstOrFail();

        $this->assertEquals('25400.00000000', $historicalTx->exchange_rate);
        $this->assertEquals('1270000.0000', $historicalTx->converted_amount);

        // Cập nhật tỷ giá USD -> VND mới lên 26,000
        $this->actingAs($student, 'sanctum')->postJson('/api/v1/exchange-rates', [
            'from_currency_id' => $usdCurrency->id,
            'to_currency_id' => $vndCurrency->id,
            'rate' => 26000,
        ])->assertStatus(201)->assertJsonPath('data.rate', '26000.00000000');

        // Kiểm tra lại giao dịch lịch sử: tuyệt đối KHÔNG bị thay đổi
        $historicalTx->refresh();
        $this->assertEquals('25400.00000000', $historicalTx->exchange_rate);
        $this->assertEquals('1270000.0000', $historicalTx->converted_amount);

        // Giao dịch USD mới phát sinh từ thời điểm này sẽ áp dụng tỷ giá mới 26,000
        $usdWallet = Wallet::where('user_id', $student->id)->where('currency_id', $usdCurrency->id)->firstOrFail();
        $incomeCat = Category::where('name', 'Thưởng')->where('is_system', true)->firstOrFail();

        $newTxRes = $this->actingAs($student, 'sanctum')->postJson('/api/v1/transactions', [
            'wallet_id' => $usdWallet->id,
            'category_id' => $incomeCat->id,
            'type' => 'income',
            'amount' => 10,
            'transaction_date' => now()->addMinute()->toDateTimeString(),
            'title' => 'Nhận 10 USD theo tỷ giá mới',
        ]);

        $newTxRes->assertStatus(201)
            ->assertJsonPath('data.exchange_rate', '26000.00000000')
            ->assertJsonPath('data.converted_amount', '260000.0000');
    }

    /**
     * 2. Tạo ngân sách và kiểm tra tự động cảnh báo khi chi tiêu vượt ngưỡng 80% và vượt 100%.
     */
    public function test_budget_tracking_and_automatic_warning_and_exceeded_notifications(): void
    {
        $student = User::where('username', 'trantridung')->firstOrFail();
        $cashWallet = Wallet::where('user_id', $student->id)->where('name', 'Ví Tiền Mặt')->firstOrFail();
        $shoppingCat = Category::where('name', 'Mua sắm')->where('is_system', true)->firstOrFail();

        // Tạo ngân sách cho tháng kế tiếp với hạn mức 1,000,000 VND, ngưỡng cảnh báo 80%
        $nextMonthDate = now()->addMonthNoOverflow();
        $budgetRes = $this->actingAs($student, 'sanctum')->postJson('/api/v1/budgets', [
            'name' => 'Ngân sách kiểm thử cảnh báo',
            'month' => (int) $nextMonthDate->month,
            'year' => (int) $nextMonthDate->year,
            'total_limit' => 1000000,
            'warning_threshold' => 80,
            'categories' => [
                ['category_id' => $shoppingCat->id, 'limit_amount' => 1000000, 'warning_threshold' => 80],
            ],
        ]);

        $budgetRes->assertStatus(201)->assertJsonPath('data.total_limit', '1000000.0000');
        $budgetId = $budgetRes->json('data.id');

        // Chi 850,000 VND (85% hạn mức) => phải bật is_warning = true và tạo thông báo budget_warning
        $this->actingAs($student, 'sanctum')->postJson('/api/v1/transactions', [
            'wallet_id' => $cashWallet->id,
            'category_id' => $shoppingCat->id,
            'type' => 'expense',
            'amount' => 850000,
            'transaction_date' => $nextMonthDate->copy()->startOfMonth()->addDays(2)->toDateTimeString(),
            'title' => 'Mua quần áo mùa đông',
        ])->assertStatus(201);

        $this->actingAs($student, 'sanctum')
            ->getJson("/api/v1/budgets/{$budgetId}")
            ->assertStatus(200)
            ->assertJsonPath('data.spent_amount', '850000.0000')
            ->assertJsonPath('data.usage_percent', 85)
            ->assertJsonPath('data.is_warning', true);

        $this->assertTrue(
            Notification::where('user_id', $student->id)->where('type', 'budget_warning')->exists()
        );

        // Chi thêm 250,000 VND (tổng 1,100,000 = 110%) => vượt ngân sách (budget_exceeded)
        $this->actingAs($student, 'sanctum')->postJson('/api/v1/transactions', [
            'wallet_id' => $cashWallet->id,
            'category_id' => $shoppingCat->id,
            'type' => 'expense',
            'amount' => 250000,
            'transaction_date' => $nextMonthDate->copy()->startOfMonth()->addDays(3)->toDateTimeString(),
            'title' => 'Mua giày thể thao',
        ])->assertStatus(201);

        $this->actingAs($student, 'sanctum')
            ->getJson("/api/v1/budgets/{$budgetId}")
            ->assertStatus(200)
            ->assertJsonPath('data.is_exceeded', true);

        $this->assertTrue(
            Notification::where('user_id', $student->id)->where('type', 'budget_exceeded')->exists()
        );
    }

    /**
     * 3. Tạo mục tiêu tiết kiệm, đóng góp trích từ ví nguồn, kiểm tra hoàn thành 100% và thông báo.
     */
    public function test_savings_goal_contributions_and_completion_notification(): void
    {
        $student = User::where('username', 'trantridung')->firstOrFail();
        $bankWallet = Wallet::where('user_id', $student->id)->where('name', 'Ngân hàng Vietcombank')->firstOrFail();
        $bankBefore = (float) $bankWallet->current_balance;

        $goalRes = $this->actingAs($student, 'sanctum')->postJson('/api/v1/savings-goals', [
            'name' => 'Quỹ Mua Màn Hình Lập Trình 4K',
            'target_amount' => 2000000,
            'deadline_date' => now()->addMonths(3)->toDateString(),
        ]);

        $goalRes->assertStatus(201);
        $goalId = $goalRes->json('data.id');

        // Đóng góp 2,000,000 VND trích trực tiếp từ Vietcombank => hoàn thành 100% mục tiêu
        $contribRes = $this->actingAs($student, 'sanctum')->postJson("/api/v1/savings-goals/{$goalId}/contributions", [
            'from_wallet_id' => $bankWallet->id,
            'amount' => 2000000,
            'note' => 'Đóng góp đủ 100% mục tiêu',
        ]);

        $contribRes->assertStatus(201)
            ->assertJsonPath('data.goal.status', 'completed')
            ->assertJsonPath('data.goal.progress_percent', 100);

        $this->assertEquals($bankBefore - 2000000, (float) $bankWallet->fresh()->current_balance);
        $this->assertTrue(
            Notification::where('user_id', $student->id)->where('type', 'savings_goal')->exists()
        );
    }

    /**
     * 4. Kiểm tra Thống kê báo cáo (Tổng thu, Tổng chi, Tổng tài sản, Biểu đồ Tròn/Cột/Đường) từ dữ liệu thật.
     */
    public function test_statistics_and_reports_are_calculated_from_real_database_records(): void
    {
        $student = User::where('username', 'trantridung')->firstOrFail();
        $seededIncome = Transaction::where('user_id', $student->id)
            ->where('type', 'income')
            ->orderBy('transaction_date')
            ->firstOrFail();
        $year = (int) $seededIncome->transaction_date->year;
        $month = (int) $seededIncome->transaction_date->month;

        $res = $this->actingAs($student, 'sanctum')->getJson("/api/v1/reports/overview?period=monthly&year={$year}&month={$month}");

        $res->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.summary.total_income', '7270000.0000') // 6,000,000 VND + 50 USD * 25,400 = 7,270,000 VND
            ->assertJsonPath('data.summary.total_expense', '880000.0000')  // 350,000 + 530,000 = 880,000 VND
            ->assertJsonStructure([
                'data' => [
                    'summary' => ['total_income', 'total_expense', 'net_cashflow', 'total_net_worth'],
                    'wallets',
                    'charts' => ['pie_expense_by_category', 'pie_income_by_category', 'bar_and_line_series'],
                ],
            ]);
    }

    /**
     * 5. Kiểm tra Đồng bộ Ngoại tuyến (Sync Push / Pull), Chống tạo giao dịch trùng (Idempotency & UUID)
     * và Xử lý xung đột dữ liệu (Conflict Detection & Resolution).
     */
    public function test_offline_sync_idempotency_duplicate_prevention_and_conflict_resolution(): void
    {
        $student = User::where('username', 'trantridung')->firstOrFail();
        $cashWallet = Wallet::where('user_id', $student->id)->where('name', 'Ví Tiền Mặt')->firstOrFail();
        $foodCat = Category::where('name', 'Ăn uống')->where('is_system', true)->firstOrFail();

        $balanceBefore = (float) $cashWallet->current_balance;
        $txUuid = (string) Str::uuid();
        $idempotencyKey = (string) Str::uuid();

        $syncPayload = [
            'device_uuid' => 'device-sync-test-01',
            'items' => [
                [
                    'idempotency_key' => $idempotencyKey,
                    'entity_type' => 'transaction',
                    'entity_uuid' => $txUuid,
                    'operation' => 'create',
                    'client_version' => 1,
                    'payload' => [
                        'wallet_id' => $cashWallet->id,
                        'category_id' => $foodCat->id,
                        'type' => 'expense',
                        'amount' => 100000,
                        'transaction_date' => now()->toDateTimeString(),
                        'title' => 'Giao dịch tạo khi ngoại tuyến',
                    ],
                ],
            ],
        ];

        // A. Lần Push thứ 1: Tạo giao dịch thành công và trừ 100,000 VND khỏi ví
        $push1 = $this->actingAs($student, 'sanctum')->postJson('/api/v1/sync/push', $syncPayload);
        $push1->assertStatus(200)->assertJsonPath('data.results.0.status', 'success');
        $this->assertEquals($balanceBefore - 100000, (float) $cashWallet->fresh()->current_balance);

        // B. Lần Push thứ 2 (Gửi lại cùng idempotency_key do rớt mạng): Không được tạo giao dịch trùng hay trừ tiền lần 2
        $push2 = $this->actingAs($student, 'sanctum')->postJson('/api/v1/sync/push', $syncPayload);
        $push2->assertStatus(200)
            ->assertJsonPath('data.results.0.status', 'success')
            ->assertJsonPath('data.results.0.idempotent_replay', true);
        $this->assertEquals($balanceBefore - 100000, (float) $cashWallet->fresh()->current_balance);
        $this->assertEquals(1, Transaction::where('uuid', $txUuid)->count());

        // C. Giả lập xung đột: Giao dịch trên Server đã được thiết bị khác sửa lên version = 2
        $tx = Transaction::where('uuid', $txUuid)->firstOrFail();
        $this->actingAs($student, 'sanctum')->putJson("/api/v1/transactions/{$tx->id}", [
            'amount' => 120000,
            'title' => 'Bản đã sửa trên Server (version 2)',
        ])->assertStatus(200);

        // Thiết bị ngoại tuyến đẩy bản sửa với client_version = 1 (< server_version = 2) => Phải báo "conflict"
        $conflictPush = $this->actingAs($student, 'sanctum')->postJson('/api/v1/sync/push', [
            'device_uuid' => 'device-sync-test-01',
            'items' => [
                [
                    'idempotency_key' => (string) Str::uuid(),
                    'entity_type' => 'transaction',
                    'entity_uuid' => $txUuid,
                    'operation' => 'update',
                    'client_version' => 1,
                    'payload' => [
                        'amount' => 180000,
                        'title' => 'Bản sửa ngoại tuyến trên máy (xung đột)',
                    ],
                ],
            ],
        ]);

        $conflictPush->assertStatus(200)
            ->assertJsonPath('data.has_conflicts', true)
            ->assertJsonPath('data.results.0.status', 'conflict');

        $syncLogId = $conflictPush->json('data.results.0.sync_log_id');

        // D. Người dùng chọn giải quyết xung đột: Giữ bản trên máy (keep_client)
        $resolveRes = $this->actingAs($student, 'sanctum')->postJson('/api/v1/sync/resolve-conflict', [
            'sync_log_id' => $syncLogId,
            'resolution' => 'keep_client',
        ]);

        $resolveRes->assertStatus(200)->assertJsonPath('data.status', 'success');
        $this->assertEquals('180000.0000', $tx->fresh()->amount);
    }
}
