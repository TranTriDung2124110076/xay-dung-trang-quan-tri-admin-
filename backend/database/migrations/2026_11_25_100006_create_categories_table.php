<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->char('uuid', 36)->unique()->comment('UUID đồng bộ ngoại tuyến');
            $table->foreignId('user_id')->nullable()->constrained('users')->cascadeOnDelete();
            $table->foreignId('parent_id')->nullable()->constrained('categories')->nullOnDelete();
            $table->string('name', 100)->comment('Tên danh mục tiếng Việt');
            $table->string('name_en', 100)->nullable()->comment('Tên danh mục tiếng Anh');
            $table->enum('type', ['income', 'expense']);
            $table->string('icon', 50)->default('tag');
            $table->string('color', 20)->default('#1976D2');
            $table->boolean('is_system')->default(false)->comment('Danh mục mặc định hệ thống');
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->unsignedInteger('version')->default(1);
            $table->timestamp('synced_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['user_id', 'type', 'is_active'], 'idx_categories_user_type');
            $table->index('is_system', 'idx_categories_system');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};