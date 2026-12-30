<?php

namespace Tests\Feature;

use App\Models\AdminLog;
use App\Models\Category;
use App\Models\Currency;
use App\Models\Transaction;
use App\Models\User;
use App\Models\Wallet;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Str;
use Tests\TestCase;

/**
 * Bộ Kiểm thử Nghiệm thu Toàn diện 24 Tình huống Nghiệp vụ (Phần 8) + Chế độ chọn ngôn ngữ (VI / EN).
 * Mọi kịch bản đều chạy trên Database MySQL thật (smart_expense_db).
 */
class Phase10Complete24ScenariosTest extends TestCase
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
     * Thực thi tuần tự và kiểm chứng rõ ràng toàn bộ 24 kịch bản kiểm thử bắt buộc trong Phần 8.
     */
    public function test_all_24_mandatory_scenarios_pass_on_real_mysql_database(): void
    {
        $admin = User::where('username', 'admin')->firstOrFail();
        $student = User::where('username', 'trantridung')->firstOrFail();

        // =========================================================================
        // KỊCH BẢN 01: Đăng ký tài khoản
        // =========================================================================
        $regRes = $this->postJson('/api/v1/auth/register', [
            'username' => 'sv_test_24',
            'email' => 'sv_test_24@student.edu.vn',
            'full_name' => 'Sinh Viên Kiểm Thử 24',
            'phone' => '0933445566',
            'password' => 'PassTest@123',
            'password_confirmation' => 'PassTest@123',
            'primary_currency_code' => 'VND',
            'language' => 'vi',
            'device_uuid' => 'device-scenario-01',
            'device_name' => 'Android Emulator Pixel 7',
            'platform' => 'android',
        ]);
        $regRes->assertStatus(201)->assertJsonPath('success', true);
        $newUser = User::where('username', 'sv_test_24')->firstOrFail();

        // =========================================================================
        // KỊCH BẢN 02: Đăng nhập sai và đúng
        // =========================================================================
        $this->postJson('/api/v1/auth/login', [
            'username' => 'sv_test_24',
            'password' => 'SaiMatKhau@000',
        ])->assertStatus(422)->assertJsonPath('code', 'VALIDATION_ERROR');

        $loginRes = $this->postJson('/api/v1/auth/login', [
            'username' => 'sv_test_24',
            'password' => 'PassTest@123',
            'device_uuid' => 'device-scenario-01',
        ]);
        $loginRes->assertStatus(200)->assertJsonPath('data.user.username', 'sv_test_24');

        // =========================================================================
        // KỊCH BẢN 03: Phân quyền Admin / User
        // =========================================================================
        $this->actingAs($newUser, 'sanctum')->getJson('/api/v1/admin/ping')->assertStatus(403);
        $this->actingAs($admin, 'sanctum')->getJson('/api/v1/admin/ping')->assertStatus(200);

        // =========================================================================
        // KỊCH BẢN 04: Người dùng không truy cập được dữ liệu người khác
        // =========================================================================
        $studentWallet = Wallet::where('user_id', $student->id)->firstOrFail();
        $this->actingAs($newUser, 'sanctum')
            ->getJson("/api/v1/wallets/{$studentWallet->id}")
            ->assertStatus(403)
            ->assertJsonPath('code', 'FORBIDDEN');

        // =========================================================================
        // KỊCH BẢN 05: Tạo nhiều ví khác loại tiền (VND, USD, JPY)
        // =========================================================================
        $wVnd1 = $this->actingAs($newUser, 'sanctum')->postJson('/api/v1/wallets', [
            'name' => 'Ví Tiền Mặt VND',
            'type' => 'cash',
            'currency_code' => 'VND',
            'initial_balance' => 3000000,
        ])->assertStatus(201)->json('data');

        $wVnd2 = $this->actingAs($newUser, 'sanctum')->postJson('/api/v1/wallets', [
            'name' => 'Ví Ngân Hàng MB VND',
            'type' => 'bank',
            'currency_code' => 'VND',
            'initial_balance' => 5000000,
        ])->assertStatus(201)->json('data');

        $wUsd = $this->actingAs($newUser, 'sanctum')->postJson('/api/v1/wallets', [
            'name' => 'Ví Ngoại Tệ USD',
            'type' => 'savings',
            'currency_code' => 'USD',
            'initial_balance' => 100.00,
        ])->assertStatus(201)->json('data');

        // =========================================================================
        // KỊCH BẢN 06: Thêm giao dịch thu
        // =========================================================================
        $incomeCat = Category::where('name', 'Lương')->where('is_system', true)->firstOrFail();
        $txIncome = $this->actingAs($newUser, 'sanctum')->postJson('/api/v1/transactions', [
            'wallet_id' => $wVnd2['id'],
            'category_id' => $incomeCat->id,
            'type' => 'income',
            'amount' => 2000000,
            'transaction_date' => now()->toDateTimeString(),
            'title' => 'Nhận lương trợ giảng',
        ])->assertStatus(201)->json('data');

        $this->assertEquals(7000000.0, (float) Wallet::find($wVnd2['id'])->current_balance);

        // =========================================================================
        // KỊCH BẢN 07: Thêm giao dịch chi
        // =========================================================================
        $expenseCat = Category::where('name', 'Ăn uống')->where('is_system', true)->firstOrFail();
        $txExpense = $this->actingAs($newUser, 'sanctum')->postJson('/api/v1/transactions', [
            'wallet_id' => $wVnd1['id'],
            'category_id' => $expenseCat->id,
            'type' => 'expense',
            'amount' => 400000,
            'transaction_date' => now()->toDateTimeString(),
            'title' => 'Ăn uống tuần 1',
        ])->assertStatus(201)->json('data');

        $this->assertEquals(2600000.0, (float) Wallet::find($wVnd1['id'])->current_balance);

        // =========================================================================
        // KỊCH BẢN 08: Chỉnh sửa giao dịch (400,000 -> 600,000)
        // =========================================================================
        $this->actingAs($newUser, 'sanctum')->putJson("/api/v1/transactions/{$txExpense['id']}", [
            'amount' => 600000,
            'title' => 'Ăn uống tuần 1 (đã chỉnh sửa)',
        ])->assertStatus(200);

        $this->assertEquals(2400000.0, (float) Wallet::find($wVnd1['id'])->current_balance);

        // =========================================================================
        // KỊCH BẢN 09: Xóa giao dịch (Xóa khoản chi 600,000 -> hoàn tiền ví lên lại 3,000,000)
        // =========================================================================
        $this->actingAs($newUser, 'sanctum')
            ->deleteJson("/api/v1/transactions/{$txExpense['id']}")
            ->assertStatus(200);

        $this->assertEquals(3000000.0, (float) Wallet::find($wVnd1['id'])->current_balance);

        // =========================================================================
        // KỊCH BẢN 10: Chuyển tiền cùng loại tiền (Chuyển 500,000 VND từ MB sang Tiền mặt, phí 1,000 VND)
        // =========================================================================
        $this->actingAs($newUser, 'sanctum')->postJson('/api/v1/wallet-transfers', [
            'from_wallet_id' => $wVnd2['id'],
            'to_wallet_id' => $wVnd1['id'],
            'source_amount' => 500000,
            'transfer_fee' => 1000,
            'transfer_date' => now()->toDateTimeString(),
        ])->assertStatus(201);

        // =========================================================================
        // KỊCH BẢN 11: Chuyển tiền khác loại tiền (Chuyển 10 USD sang Ví MB VND theo tỷ giá 25,400)
        // =========================================================================
        $this->actingAs($newUser, 'sanctum')->postJson('/api/v1/wallet-transfers', [
            'from_wallet_id' => $wUsd['id'],
            'to_wallet_id' => $wVnd2['id'],
            'source_amount' => 10.00,
            'exchange_rate' => 25400,
            'transfer_fee' => 0,
            'transfer_date' => now()->toDateTimeString(),
        ])->assertStatus(201);

        // =========================================================================
        // KỊCH BẢN 12: Kiểm tra số dư sau chuyển tiền
        // =========================================================================
        // Ví Tiền mặt VND: 3,000,000 + 500,000 = 3,500,000
        // Ví MB VND: 7,000,000 - 501,000 + 254,000 = 6,753,000
        // Ví USD: 100 - 10 = 90.00
        $this->assertEquals(3500000.0, (float) Wallet::find($wVnd1['id'])->current_balance);
        $this->assertEquals(6753000.0, (float) Wallet::find($wVnd2['id'])->current_balance);
        $this->assertEquals(90.0, (float) Wallet::find($wUsd['id'])->current_balance);

        // =========================================================================
        // KỊCH BẢN 13: Kiểm tra tỷ giá lịch sử không đổi khi tỷ giá hệ thống thay đổi
        // =========================================================================
        $usdTx = $this->actingAs($newUser, 'sanctum')->postJson('/api/v1/transactions', [
            'wallet_id' => $wUsd['id'],
            'category_id' => $incomeCat->id,
            'type' => 'income',
            'amount' => 20,
            'exchange_rate' => 25400,
            'transaction_date' => now()->toDateTimeString(),
            'title' => 'Thu 20 USD chốt tỷ giá 25,400',
        ])->assertStatus(201)->json('data');

        $usdId = Currency::where('code', 'USD')->value('id');
        $vndId = Currency::where('code', 'VND')->value('id');
        $this->actingAs($admin, 'sanctum')->postJson('/api/v1/exchange-rates', [
            'from_currency_id' => $usdId,
            'to_currency_id' => $vndId,
            'rate' => 26200,
        ])->assertStatus(201);

        $reloadedUsdTx = Transaction::findOrFail($usdTx['id']);
        $this->assertEquals('25400.00000000', $reloadedUsdTx->exchange_rate);
        $this->assertEquals('508000.0000', $reloadedUsdTx->converted_amount);

        // =========================================================================
        // KỊCH BẢN 14: Tạo ngân sách & theo dõi cảnh báo
        // =========================================================================
        $budget = $this->actingAs($newUser, 'sanctum')->postJson('/api/v1/budgets', [
            'name' => 'Ngân sách Tháng Kiểm Thử',
            'month' => (int) now()->month,
            'year' => (int) now()->year,
            'total_limit' => 2000000,
            'warning_threshold' => 80,
        ])->assertStatus(201)->json('data');
        $this->assertEquals('2000000.0000', $budget['total_limit']);

        // =========================================================================
        // KỊCH BẢN 15: Theo dõi mục tiêu tiết kiệm & đóng góp
        // =========================================================================
        $goal = $this->actingAs($newUser, 'sanctum')->postJson('/api/v1/savings-goals', [
            'name' => 'Tiết kiệm học phí chứng chỉ quốc tế',
            'target_amount' => 1000000,
            'deadline_date' => now()->addMonths(4)->toDateString(),
        ])->assertStatus(201)->json('data');

        $contrib = $this->actingAs($newUser, 'sanctum')->postJson("/api/v1/savings-goals/{$goal['id']}/contributions", [
            'from_wallet_id' => $wVnd1['id'],
            'amount' => 1000000,
        ])->assertStatus(201)->json('data');
        $this->assertEquals('completed', $contrib['goal']['status']);

        // =========================================================================
        // KỊCH BẢN 16: Kiểm tra thống kê (tính từ dữ liệu thật)
        // =========================================================================
        $report = $this->actingAs($newUser, 'sanctum')
            ->getJson('/api/v1/reports/overview?period=monthly')
            ->assertStatus(200)
            ->json('data');
        // Thu nhập: 2,000,000 VND + 20 USD * 25,400 (508,000 VND) = 2,508,000 VND
        $this->assertEquals('2508000.0000', $report['summary']['total_income']);

        // =========================================================================
        // KỊCH BẢN 17, 18, 19: Thêm giao dịch khi ngoại tuyến -> Đồng bộ khi có Internet -> Không tạo giao dịch trùng
        // =========================================================================
        $offlineTxUuid = (string) Str::uuid();
        $idempotencyKey = (string) Str::uuid();
        $pushBody = [
            'device_uuid' => 'device-scenario-01',
            'items' => [
                [
                    'idempotency_key' => $idempotencyKey,
                    'entity_type' => 'transaction',
                    'entity_uuid' => $offlineTxUuid,
                    'operation' => 'create',
                    'client_version' => 1,
                    'payload' => [
                        'wallet_id' => $wVnd1['id'],
                        'category_id' => $expenseCat->id,
                        'type' => 'expense',
                        'amount' => 150000,
                        'transaction_date' => now()->toDateTimeString(),
                        'title' => 'Giao dịch tạo ngoại tuyến #17',
                    ],
                ],
            ],
        ];

        // Đồng bộ lần 1
        $this->actingAs($newUser, 'sanctum')->postJson('/api/v1/sync/push', $pushBody)
            ->assertStatus(200)
            ->assertJsonPath('data.results.0.status', 'success');

        // Đồng bộ lặp lại lần 2 (chống tạo giao dịch trùng)
        $this->actingAs($newUser, 'sanctum')->postJson('/api/v1/sync/push', $pushBody)
            ->assertStatus(200)
            ->assertJsonPath('data.results.0.idempotent_replay', true);
        $this->assertEquals(1, Transaction::where('uuid', $offlineTxUuid)->count());

        // =========================================================================
        // KỊCH BẢN 20: Xử lý xung đột dữ liệu
        // =========================================================================
        $syncedTx = Transaction::where('uuid', $offlineTxUuid)->firstOrFail();
        $this->actingAs($newUser, 'sanctum')->putJson("/api/v1/transactions/{$syncedTx->id}", [
            'amount' => 200000,
            'title' => 'Đã cập nhật trên Server lên v2',
        ])->assertStatus(200);

        $conflictRes = $this->actingAs($newUser, 'sanctum')->postJson('/api/v1/sync/push', [
            'device_uuid' => 'device-scenario-01',
            'items' => [
                [
                    'idempotency_key' => (string) Str::uuid(),
                    'entity_type' => 'transaction',
                    'entity_uuid' => $offlineTxUuid,
                    'operation' => 'update',
                    'client_version' => 1,
                    'payload' => ['amount' => 250000],
                ],
            ],
        ])->assertStatus(200)->assertJsonPath('data.has_conflicts', true);

        $conflictLogId = $conflictRes->json('data.results.0.sync_log_id');
        $this->actingAs($newUser, 'sanctum')->postJson('/api/v1/sync/resolve-conflict', [
            'sync_log_id' => $conflictLogId,
            'resolution' => 'keep_server',
        ])->assertStatus(200);
        $this->assertEquals('200000.0000', $syncedTx->fresh()->amount);

        // =========================================================================
        // KỊCH BẢN 21 & 22: Admin xem giao dịch & Ghi nhật ký Admin (admin_logs)
        // =========================================================================
        $this->actingAs($admin)->get("/admin/transactions/{$syncedTx->id}")->assertStatus(200);
        $this->assertTrue(
            AdminLog::where('admin_id', $admin->id)
                ->where('action', 'VIEW_TRANSACTION_DETAIL')
                ->where('target_record_id', (string) $syncedTx->id)
                ->exists()
        );

        // =========================================================================
        // KỊCH BẢN 23 & 24: Chế độ Sáng / Tối & Kiểm tra dữ liệu bền vững sau khi khởi động lại ứng dụng (/auth/me & /sync/pull)
        // =========================================================================
        $this->actingAs($newUser, 'sanctum')->putJson('/api/v1/settings', [
            'theme_mode' => 'dark',
            'language' => 'en',
        ])->assertStatus(200)->assertJsonPath('data.theme_mode', 'dark');

        // Giả lập khởi động lại ứng dụng: gọi /auth/me và /sync/pull để hydrate lại toàn bộ dữ liệu
        $this->actingAs($newUser, 'sanctum')->getJson('/api/v1/auth/me')
            ->assertStatus(200)
            ->assertJsonPath('data.settings.theme_mode', 'dark')
            ->assertJsonPath('data.settings.language', 'en');

        $pullData = $this->actingAs($newUser, 'sanctum')->getJson('/api/v1/sync/pull')
            ->assertStatus(200)
            ->json('data');
        $this->assertCount(3, $pullData['wallets']);
    }
}
