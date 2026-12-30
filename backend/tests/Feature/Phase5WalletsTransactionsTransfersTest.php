<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\User;
use App\Models\Wallet;
use Carbon\Carbon;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Phase5WalletsTransactionsTransfersTest extends TestCase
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
     * 1. Tạo nhiều ví khác loại tiền tệ (VND, USD, EUR) và kiểm tra quyền sở hữu ví giữa các người dùng.
     */
    public function test_create_multi_currency_wallets_and_enforce_ownership(): void
    {
        $student = User::where('username', 'trantridung')->firstOrFail();

        // Tạo ví điện tử MoMo (VND)
        $resVnd = $this->actingAs($student, 'sanctum')->postJson('/api/v1/wallets', [
            'name' => 'Ví Điện Tử MoMo',
            'type' => 'e_wallet',
            'currency_code' => 'VND',
            'initial_balance' => 1500000,
            'color' => '#D81B60',
            'icon' => 'cellphone',
        ]);

        $resVnd->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', 'Ví Điện Tử MoMo')
            ->assertJsonPath('data.current_balance', '1500000.0000');

        // Tạo ví ngoại tệ EUR
        $resEur = $this->actingAs($student, 'sanctum')->postJson('/api/v1/wallets', [
            'name' => 'Ví Du Lịch Châu Âu',
            'type' => 'savings',
            'currency_code' => 'EUR',
            'initial_balance' => 120.50,
        ]);

        $resEur->assertStatus(201)
            ->assertJsonPath('data.currency.code', 'EUR')
            ->assertJsonPath('data.current_balance', '120.5000');

        // Tạo một User khác thử xem ví của trantridung => phải nhận lỗi 403 FORBIDDEN
        $otherUser = User::create([
            'username' => 'hacker_test',
            'email' => 'hacker@student.edu.vn',
            'password' => 'Hacker@123',
            'full_name' => 'User Khác',
            'primary_currency_id' => $student->primary_currency_id,
            'is_active' => true,
        ]);

        $walletId = $resVnd->json('data.id');
        $this->actingAs($otherUser, 'sanctum')
            ->getJson("/api/v1/wallets/{$walletId}")
            ->assertStatus(403)
            ->assertJsonPath('code', 'FORBIDDEN');
    }

    /**
     * 2. Thêm giao dịch Thu, thêm giao dịch Chi (có đính kèm ảnh hóa đơn), sửa giao dịch và xóa giao dịch,
     * kiểm tra số dư ví cập nhật chính xác sau mỗi bước.
     */
    public function test_income_expense_edit_delete_transactions_and_balance_accuracy(): void
    {
        Storage::fake('public');

        $student = User::where('username', 'trantridung')->firstOrFail();
        $cashWallet = Wallet::where('user_id', $student->id)->where('name', 'Ví Tiền Mặt')->firstOrFail();
        $initialBalance = (float) $cashWallet->current_balance; // 1,650,000 VND

        $incomeCategory = Category::where('name', 'Thưởng')->where('is_system', true)->firstOrFail();
        $expenseCategory = Category::where('name', 'Ăn uống')->where('is_system', true)->firstOrFail();

        // A. Thêm khoản Thu 500,000 VND => số dư phải tăng lên 2,150,000 VND
        $incomeRes = $this->actingAs($student, 'sanctum')->postJson('/api/v1/transactions', [
            'wallet_id' => $cashWallet->id,
            'category_id' => $incomeCategory->id,
            'type' => 'income',
            'amount' => 500000,
            'transaction_date' => now()->toDateTimeString(),
            'title' => 'Thưởng giải nhì nghiên cứu khoa học',
        ]);

        $incomeRes->assertStatus(201)->assertJsonPath('data.amount', '500000.0000');
        $this->assertEquals($initialBalance + 500000, (float) $cashWallet->fresh()->current_balance);

        // B. Thêm khoản Chi 150,000 VND kèm ảnh hóa đơn => số dư còn 2,000,000 VND
        $fakeReceipt = UploadedFile::fake()->create('hoa_don_an_toi.jpg', 120, 'image/jpeg');
        $expenseRes = $this->actingAs($student, 'sanctum')->post('/api/v1/transactions', [
            'wallet_id' => $cashWallet->id,
            'category_id' => $expenseCategory->id,
            'type' => 'expense',
            'amount' => 150000,
            'transaction_date' => now()->toDateTimeString(),
            'title' => 'Ăn tối liên hoan nhóm đồ án',
            'receipt' => $fakeReceipt,
        ], ['Accept' => 'application/json']);

        $expenseRes->assertStatus(201);
        $this->assertCount(1, $expenseRes->json('data.images'));
        $this->assertEquals($initialBalance + 500000 - 150000, (float) $cashWallet->fresh()->current_balance);

        // C. Sửa khoản Chi từ 150,000 VND lên 250,000 VND => số dư còn 1,900,000 VND
        $expenseId = $expenseRes->json('data.id');
        $updateRes = $this->actingAs($student, 'sanctum')->putJson("/api/v1/transactions/{$expenseId}", [
            'amount' => 250000,
            'title' => 'Ăn tối liên hoan nhóm đồ án (cập nhật)',
        ]);

        $updateRes->assertStatus(200)->assertJsonPath('data.amount', '250000.0000');
        $this->assertEquals($initialBalance + 500000 - 250000, (float) $cashWallet->fresh()->current_balance);

        // D. Xóa khoản Chi 250,000 VND => số dư hoàn lại 2,150,000 VND
        $this->actingAs($student, 'sanctum')
            ->deleteJson("/api/v1/transactions/{$expenseId}")
            ->assertStatus(200);

        $this->assertEquals($initialBalance + 500000, (float) $cashWallet->fresh()->current_balance);
    }

    public function test_transaction_date_with_timezone_is_saved_in_application_timezone(): void
    {
        $student = User::where('username', 'trantridung')->firstOrFail();
        $cashWallet = Wallet::where('user_id', $student->id)->where('name', 'Ví Tiền Mặt')->firstOrFail();
        $incomeCategory = Category::where('name', 'Thưởng')->where('is_system', true)->firstOrFail();
        $utcDate = Carbon::parse('2026-03-10T16:30:00+00:00');
        $expectedDate = $utcDate->copy()->setTimezone(config('app.timezone'))->toIso8601String();

        $response = $this->actingAs($student, 'sanctum')->postJson('/api/v1/transactions', [
            'wallet_id' => $cashWallet->id,
            'category_id' => $incomeCategory->id,
            'type' => 'income',
            'amount' => 1000,
            'transaction_date' => $utcDate->toIso8601String(),
        ]);

        $response->assertCreated()->assertJsonPath('data.transaction_date', $expectedDate);
    }

    /**
     * 3. Chuyển tiền cùng loại tiền (VND -> VND có phí) và chuyển tiền khác loại tiền (USD -> VND có tỷ giá),
     * đảm bảo không tính vào thu nhập/chi phí và kiểm tra số dư ví nguồn/nhận.
     */
    public function test_same_currency_and_cross_currency_wallet_transfers(): void
    {
        $student = User::where('username', 'trantridung')->firstOrFail();
        $bankWallet = Wallet::where('user_id', $student->id)->where('name', 'Ngân hàng Vietcombank')->firstOrFail();
        $cashWallet = Wallet::where('user_id', $student->id)->where('name', 'Ví Tiền Mặt')->firstOrFail();
        $usdWallet = Wallet::where('user_id', $student->id)->where('name', 'Quỹ Dự Phòng USD')->firstOrFail();

        $bankBefore = (float) $bankWallet->current_balance; // 14,200,000 VND
        $cashBefore = (float) $cashWallet->current_balance; // 1,650,000 VND
        $usdBefore = (float) $usdWallet->current_balance;  // 250.00 USD

        // Đếm số lượng giao dịch thu/chi trước khi chuyển tiền
        $txCountBefore = $student->transactions()->count();

        // A. Chuyển tiền cùng loại tiền: Rút 1,000,000 VND từ Vietcombank sang Ví Tiền Mặt, phí chuyển 2,000 VND
        $sameRes = $this->actingAs($student, 'sanctum')->postJson('/api/v1/wallet-transfers', [
            'from_wallet_id' => $bankWallet->id,
            'to_wallet_id' => $cashWallet->id,
            'source_amount' => 1000000,
            'transfer_fee' => 2000,
            'transfer_date' => now()->toDateTimeString(),
            'note' => 'Rút tiền mặt tại ATM',
        ]);

        $sameRes->assertStatus(201)
            ->assertJsonPath('data.exchange_rate', '1.00000000')
            ->assertJsonPath('data.destination_amount', '1000000.0000');

        $this->assertEquals($bankBefore - 1002000, (float) $bankWallet->fresh()->current_balance);
        $this->assertEquals($cashBefore + 1000000, (float) $cashWallet->fresh()->current_balance);

        // B. Chuyển tiền khác loại tiền: Chuyển 20 USD từ Quỹ Dự Phòng USD sang Vietcombank (VND) theo tỷ giá 25,400
        $crossRes = $this->actingAs($student, 'sanctum')->postJson('/api/v1/wallet-transfers', [
            'from_wallet_id' => $usdWallet->id,
            'to_wallet_id' => $bankWallet->id,
            'source_amount' => 20.00,
            'exchange_rate' => 25400,
            'transfer_fee' => 0,
            'transfer_date' => now()->toDateTimeString(),
            'note' => 'Đổi 20 USD sang tài khoản VND',
        ]);

        $crossRes->assertStatus(201)
            ->assertJsonPath('data.source_amount', '20.0000')
            ->assertJsonPath('data.destination_amount', '508000.0000');

        $this->assertEquals($usdBefore - 20.00, (float) $usdWallet->fresh()->current_balance);
        $this->assertEquals($bankBefore - 1002000 + 508000, (float) $bankWallet->fresh()->current_balance);

        // C. Xác nhận chuyển tiền nội bộ KHÔNG sinh thêm giao dịch thu/chi
        $this->assertEquals($txCountBefore, $student->transactions()->count());

        // D. Kiểm thử chuyển vượt số dư ví nguồn => phải bị chặn 422
        $this->actingAs($student, 'sanctum')->postJson('/api/v1/wallet-transfers', [
            'from_wallet_id' => $usdWallet->id,
            'to_wallet_id' => $bankWallet->id,
            'source_amount' => 999999.00,
            'transfer_date' => now()->toDateTimeString(),
        ])->assertStatus(422);
    }

    public function test_ai_insights_and_transfer_advice_work_with_real_wallet_data(): void
    {
        $student = User::where('username', 'trantridung')->firstOrFail();

        $this->actingAs($student, 'sanctum')
            ->getJson('/api/v1/ai/insights')
            ->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonStructure([
                'data' => [
                    'health_score',
                    'total_net_worth',
                    'total_income',
                    'total_expense',
                    'primary_currency_symbol',
                ],
            ]);

        $answer = $this->actingAs($student, 'sanctum')
            ->postJson('/api/v1/ai/ask', [
                'question' => 'Dòng tiền nào nên chuyển và dòng tiền nào không nên chuyển để tránh lừa đảo?',
            ])
            ->assertStatus(200)
            ->assertJsonPath('success', true)
            ->json('data.answer');

        $this->assertStringContainsString('NÊN CHUYỂN', $answer);
        $this->assertStringContainsString('KHÔNG NÊN CHUYỂN', $answer);
        $this->assertStringContainsString('Lưu ý phòng lừa đảo', $answer);
    }
}
