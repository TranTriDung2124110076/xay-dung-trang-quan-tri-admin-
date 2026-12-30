<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class TransactionImage extends Model
{
    protected $fillable = [
        'uuid',
        'transaction_id',
        'image_path',
        'local_uri',
        'file_name',
        'mime_type',
        'file_size',
    ];

    protected static function booted(): void
    {
        static::creating(function (TransactionImage $image) {
            if (empty($image->uuid)) {
                $image->uuid = (string) Str::uuid();
            }
        });
    }

    public function transaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class);
    }
}