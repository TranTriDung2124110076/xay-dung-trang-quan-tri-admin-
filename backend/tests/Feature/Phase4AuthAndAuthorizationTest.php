<?php

namespace Tests\Feature;

use App\Mail\PasswordResetCodeMail;
use App\Models\User;
use App\Models\Wallet;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class Phase4AuthAndAuthorizationTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();

        // Đảm bảo dữ liệu seed (roles, currencies, admin, trantridung) đã sẵn sàng trên MySQL
        if (User::count() === 0) {
            $this->seed(DatabaseSeeder::class);
        }
    }

    /**
     * 1. Kiểm thử đăng ký tài khoản mới thành công + lưu chế độ ngôn ngữ + tạo thiết bị đăng nhập.
     */
    public function test_user_can_register_with_language_preference(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'username' => 'sinhvien_cntt_01',
            'email' => 'sinhvien01@student.edu.vn',
            'full_name' => 'Nguyễn Văn Sinh Viên',
            'phone' => '0912345678',
            'password' => 'Student@123',
            'password_confirmation' => 'Student@123',
            'primary_currency_code' => 'VND',
            'language' => 'vi',
            'device_uuid' => 'device-test-register-01',
            'device_name' => 'Xiaomi Redmi Note 13',
            'platform' => 'android',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.username', 'sinhvien_cntt_01')
            ->assertJsonPath('data.user.settings.language', 'vi')
            ->assertJsonPath('data.user.is_admin', false)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => ['user', 'token', 'token_type', 'device_uuid'],
            ]);
    }

    /**
     * 2. Kiểm thử đăng nhập sai mật khẩu và đăng nhập đúng bằng tài khoản đã seed (trantridung).
     */
    public function test_login_fails_with_wrong_password_and_succeeds_with_correct_credentials(): void
    {
        // Đăng nhập sai mật khẩu
        $badResponse = $this->postJson('/api/v1/auth/login', [
            'username' => 'trantridung',
            'password' => 'WrongPass@999',
        ]);

        $badResponse->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonPath('code', 'VALIDATION_ERROR');

        // Đăng nhập đúng
        $goodResponse = $this->postJson('/api/v1/auth/login', [
            'username' => 'trantridung',
            'password' => 'User@123456',
            'device_uuid' => 'device-samsung-s24',
            'device_name' => 'Samsung Galaxy S24',
            'platform' => 'android',
        ]);

        $goodResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.username', 'trantridung');
    }

    /**
     * 3. Kiểm thử chế độ chọn ngôn ngữ (Tiếng Việt vi <-> Tiếng Anh en) qua API /api/v1/settings và Header X-Locale.
     */
    public function test_user_can_switch_language_between_vietnamese_and_english(): void
    {
        $user = User::where('username', 'trantridung')->firstOrFail();

        // Đổi ngôn ngữ sang Tiếng Anh (en) và giao diện Dark Mode
        $enResponse = $this->actingAs($user, 'sanctum')->putJson('/api/v1/settings', [
            'language' => 'en',
            'theme_mode' => 'dark',
        ]);

        $enResponse->assertStatus(200)
            ->assertHeader('Content-Language', 'en')
            ->assertJsonPath('data.language', 'en')
            ->assertJsonPath('data.theme_mode', 'dark')
            ->assertJsonPath('message', 'Application settings saved successfully.');

        // Đổi lại sang Tiếng Việt (vi)
        $viResponse = $this->actingAs($user, 'sanctum')->putJson('/api/v1/settings', [
            'language' => 'vi',
            'theme_mode' => 'light',
        ]);

        $viResponse->assertStatus(200)
            ->assertJsonPath('data.language', 'vi')
            ->assertJsonPath('message', 'Đã lưu cài đặt ứng dụng thành công.');
    }

    /**
     * 4. Kiểm thử phân quyền Admin / User (Middleware EnsureUserIsAdmin) và Policy chống truy cập dữ liệu người khác.
     */
    public function test_role_authorization_and_ownership_policies(): void
    {
        $student = User::where('username', 'trantridung')->firstOrFail();
        $admin = User::where('username', 'admin')->firstOrFail();

        // User thường truy cập route Admin => bị chặn 403 FORBIDDEN_ADMIN_ONLY
        $this->actingAs($student, 'sanctum')
            ->getJson('/api/v1/admin/ping')
            ->assertStatus(403)
            ->assertJsonPath('code', 'FORBIDDEN_ADMIN_ONLY');

        // Admin truy cập route Admin => 200 OK
        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/admin/ping')
            ->assertStatus(200)
            ->assertJsonPath('data.role', 'admin');

        // Kiểm tra WalletPolicy: tạo một người dùng khác, không được phép xem/sửa/xóa ví của trantridung
        $otherUser = User::create([
            'username' => 'other_user_test',
            'email' => 'other@student.edu.vn',
            'password' => 'Other@123456',
            'full_name' => 'Người Dùng Khác',
            'primary_currency_id' => $student->primary_currency_id,
            'is_active' => true,
        ]);

        $studentWallet = Wallet::where('user_id', $student->id)->firstOrFail();

        $this->assertTrue(Gate::forUser($student)->allows('view', $studentWallet));
        $this->assertTrue(Gate::forUser($student)->allows('update', $studentWallet));
        $this->assertFalse(Gate::forUser($otherUser)->allows('view', $studentWallet));
        $this->assertFalse(Gate::forUser($otherUser)->allows('update', $studentWallet));
        $this->assertFalse(Gate::forUser($otherUser)->allows('delete', $studentWallet));
    }

    /**
     * 5. Kiểm thử quên mật khẩu (gửi OTP 6 số) và đặt lại mật khẩu.
     */
    public function test_forgot_and_reset_password_flow(): void
    {
        Mail::fake();

        $this->postJson('/api/v1/auth/forgot-password', [
            'email' => 'trantridung@student.edu.vn',
        ])->assertStatus(200)->assertJsonPath('success', true);

        $sentCode = null;
        Mail::assertSent(PasswordResetCodeMail::class, function (PasswordResetCodeMail $mail) use (&$sentCode) {
            $sentCode = $mail->code;

            return true;
        });

        $this->assertNotNull($sentCode);

        // Đặt lại mật khẩu với mã OTP vừa nhận
        $this->postJson('/api/v1/auth/reset-password', [
            'email' => 'trantridung@student.edu.vn',
            'code' => $sentCode,
            'password' => 'NewPass@2026',
            'password_confirmation' => 'NewPass@2026',
        ])->assertStatus(200)->assertJsonPath('success', true);
    }
}
