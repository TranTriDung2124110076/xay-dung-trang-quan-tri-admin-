<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transaction_images', function (Blueprint $table) {
            $table->id();
            $table->char('uuid', 36)->unique();
            $table->foreignId('transaction_id')->constrained('transactions')->cascadeOnDelete();
            $table->string('image_path', 255);
            $table->string('local_uri', 255)->nullable();
            $table->string('file_name', 150)->nullable();
            $table->string('mime_type', 50)->default('image/jpeg');
            $table->unsignedInteger('file_size')->nullable();
            $table->timestamps();

            $table->index('transaction_id', 'idx_tx_images_tx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transaction_images');
    }
};