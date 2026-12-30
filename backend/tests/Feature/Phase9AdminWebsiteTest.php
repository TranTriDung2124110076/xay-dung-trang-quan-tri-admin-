<?php

namespace Tests\Feature;

use App\Models\AdminLog;
use App\Models\Transaction;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class Phase9AdminWebsiteTest extends TestCase
{
    use DatabaseTransactions;

    public function test_guest_is_redirected_to_admin_login_when_accessing_dashboard(): void
    {
        $this->get('/admin/dashboard')
            ->assertRedirect(route('admin.login'));
    }

    protected function setUp(): void
    {
        parent::setUp();

        if (User::count() === 0) {
            $this->seed(DatabaseSeeder::class);
        }
    }

    /**
     * 1. Kiểm thử đăng nhập Admin, truy cập 12 trang Website Admin và chặn User thường truy cập.
     */
    public function test_admin_can_access_all_12_pages_and_normal_user_is_blocked(): void
    {
        $admin = User::where('username', 'admin')->firstOrFail();
        $student = User::where('username', 'trantridung')->firstOrFail();
        $tx = Transaction::where('user_id', $student->id)->firstOrFail();

        // User thường truy cập trang Dashboard Admin => bị chặn 403
        $this->actingAs($student)->get('/admin/dashboard')->assertStatus(403);

        // Truy cập lối tắt Admin phải chuyển đến trang đăng nhập
        $this->get('/admin')->assertRedirect(route('admin.login'));

        // Trang #1: Trang đăng nhập Admin
        $this->get('/admin/login')->assertStatus(200);

        // Đăng nhập bằng tài khoản Admin thật
        $this->post('/admin/login', [
            'username' => 'admin',
            'password' => 'Admin@123456',
        ])->assertRedirect('/admin/dashboard');

        // Kiểm tra toàn bộ các trang quản trị từ #2 đến #12 đều trả về HTTP 200 OK
        $this->actingAs($admin)->get('/admin/dashboard')->assertStatus(200);
        $this->actingAs($admin)->get('/admin/users')->assertStatus(200);
        $this->actingAs($admin)->get("/admin/users/{$student->id}")->assertStatus(200);
        $this->actingAs($admin)->get('/admin/transactions')->assertStatus(200);
        $this->actingAs($admin)->get("/admin/transactions/{$tx->id}")->assertStatus(200);
        $this->actingAs($admin)->get('/admin/categories')->assertStatus(200);
        $this->actingAs($admin)->get('/admin/currencies')->assertStatus(200);
        $this->actingAs($admin)->get('/admin/exchange-rates')->assertStatus(200);
        $this->actingAs($admin)->get('/admin/statistics')->assertStatus(200);
        $this->actingAs($admin)->get('/admin/logs')->assertStatus(200);
        $this->actingAs($admin)->get('/admin/settings')->assertStatus(200);
    }

    /**
     * 2. Kiểm thử ghi nhật ký Admin (admin_logs) tự động khi Admin xem giao dịch của người dùng
     * và khi Admin khóa / mở khóa tài khoản người dùng.
     */
    public function test_admin_viewing_user_transactions_and_locking_account_are_recorded_in_admin_logs(): void
    {
        $admin = User::where('username', 'admin')->firstOrFail();
        $student = User::where('username', 'trantridung')->firstOrFail();
        $tx = Transaction::where('user_id', $student->id)->firstOrFail();

        $logsBefore = AdminLog::count();

        // Admin xem chi tiết giao dịch của sinh viên
        $this->actingAs($admin)
            ->get("/admin/transactions/{$tx->id}")
            ->assertStatus(200);

        $this->assertTrue(
            AdminLog::where('admin_id', $admin->id)
                ->where('action', 'VIEW_TRANSACTION_DETAIL')
                ->where('target_user_id', $student->id)
                ->where('target_record_id', (string) $tx->id)
                ->exists()
        );

        // Admin khóa tài khoản người dùng
        $this->actingAs($admin)
            ->patch("/admin/users/{$student->id}/toggle-status", [
                'locked_reason' => 'Kiểm thử khóa tài khoản và ghi nhật ký Admin',
            ])
            ->assertRedirect();

        $this->assertFalse($student->fresh()->is_active);
        $this->assertTrue(
            AdminLog::where('admin_id', $admin->id)
                ->where('action', 'LOCK_USER_ACCOUNT')
                ->where('target_user_id', $student->id)
                ->exists()
        );

        // Admin mở khóa lại tài khoản
        $this->actingAs($admin)
            ->patch("/admin/users/{$student->id}/toggle-status")
            ->assertRedirect();

        $this->assertTrue($student->fresh()->is_active);
        $this->assertGreaterThan($logsBefore + 2, AdminLog::count());
    }
}
