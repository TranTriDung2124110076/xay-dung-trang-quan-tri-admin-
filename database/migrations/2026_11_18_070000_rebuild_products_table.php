<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Bảng products ban đầu chỉ có id + timestamps (migration cũ để trống).
 * Migration này dựng lại bảng đầy đủ cột. Chỉ chạy khi bảng chưa có cột `name`
 * nên an toàn nếu chạy lại, và không đụng vào dữ liệu nếu bảng đã đúng cấu trúc.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('products', 'name')) {
            return;
        }

        Schema::dropIfExists('products');

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')
                ->nullable()
                ->constrained('categories')
                ->nullOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('sku', 50)->nullable()->unique();
            $table->unsignedBigInteger('price')->default(0);   // VND, không có phần thập phân
            $table->unsignedInteger('stock')->default(0);
            $table->text('description')->nullable();
            $table->string('image')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['is_active', 'category_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
