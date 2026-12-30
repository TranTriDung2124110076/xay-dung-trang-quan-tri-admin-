<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_devices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('device_uuid', 100);
            $table->string('device_name', 150);
            $table->enum('platform', ['android', 'ios', 'web'])->default('android');
            $table->string('os_version', 50)->nullable();
            $table->string('app_version', 30)->nullable();
            $table->string('expo_push_token', 255)->nullable();
            $table->unsignedBigInteger('personal_access_token_id')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('last_active_at')->nullable();
            $table->timestamp('last_sync_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['user_id', 'device_uuid'], 'uq_user_device');
            $table->index('personal_access_token_id', 'idx_devices_token');
            $table->index('is_active', 'idx_devices_active');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_devices');
    }
};