<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('currencies', function (Blueprint $table) {
            $table->id();
            $table->string('code', 10)->unique()->comment('Mã tiền tệ ISO 4217: VND, USD, EUR, JPY, KRW');
            $table->string('name', 100)->comment('Tên tiền tệ tiếng Việt');
            $table->string('name_en', 100)->nullable()->comment('Tên tiền tệ tiếng Anh');
            $table->string('symbol', 10)->comment('Ký hiệu: ₫, $, €, ¥, ₩');
            $table->enum('symbol_position', ['before', 'after'])->default('after');
            $table->unsignedTinyInteger('decimal_places')->default(0)->comment('Số chữ số thập phân hiển thị');
            $table->char('thousand_separator', 1)->default('.');
            $table->char('decimal_separator', 1)->default(',');
            $table->boolean('is_default')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index('is_active', 'idx_currencies_active');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('currencies');
    }
};