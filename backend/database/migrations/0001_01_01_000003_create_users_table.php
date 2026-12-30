<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->char('uuid', 36)->unique()->comment('UUID định danh đồng bộ');
            $table->string('username', 50)->unique()->comment('Tên đăng nhập duy nhất');
            $table->string('email', 150)->unique()->comment('Email khôi phục mật khẩu');
            $table->string('password');
            $table->string('full_name', 150);
            $table->string('phone', 20)->nullable();
            $table->string('avatar_url', 255)->nullable();
            $table->foreignId('primary_currency_id')
                ->constrained('currencies')
                ->restrictOnDelete();
            $table->boolean('is_active')->default(true)->comment('Trạng thái hoạt động (false = bị khóa)');
            $table->string('locked_reason', 255)->nullable();
            $table->timestamp('email_verified_at')->nullable();
            $table->timestamp('last_login_at')->nullable();
            $table->rememberToken();
            $table->timestamps();
            $table->softDeletes();

            $table->index('is_active', 'idx_users_status');
            $table->index('primary_currency_id', 'idx_users_primary_currency');
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
    }
};