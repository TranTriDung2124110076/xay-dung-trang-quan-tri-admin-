<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->enum('theme_mode', ['light', 'dark', 'system'])->default('system')->comment('Chế độ giao diện Sáng/Tối/Hệ thống');
            $table->enum('language', ['vi', 'en'])->default('vi')->comment('Chế độ chọn ngôn ngữ: Tiếng Việt (vi) hoặc Tiếng Anh (en)');
            $table->boolean('daily_reminder_enabled')->default(true);
            $table->time('daily_reminder_time')->default('20:00:00');
            $table->boolean('budget_alert_enabled')->default(true);
            $table->decimal('budget_warning_threshold', 5, 2)->default(80.00);
            $table->boolean('auto_sync_enabled')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_settings');
    }
};