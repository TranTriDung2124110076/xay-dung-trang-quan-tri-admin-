<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class RecurringTransaction extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'uuid',
        'user_id',
        'wallet_id',
        'category_id',
        'currency_id',
        'title',
        'type',
        'amount',
        'frequency',
        'interval_count',
        'start_date',
        'end_date',
        'next_due_date',
        'last_processed_date',
        'auto_create_transaction',
        'is_active',
        'note',
        'version',
        'synced_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:4',
            'interval_count' => 'integer',
            'start_date' => 'date',
            'end_date' => 'date',
            'next_due_date' => 'date',
            'last_processed_date' => 'date',
            'auto_create_transaction' => 'boolean',
            'is_active' => 'boolean',
            'version' => 'integer',
            'synced_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (RecurringTransaction $item) {
            if (empty($item->uuid)) {
                $item->uuid = (string) Str::uuid();
            }
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function wallet(): BelongsTo
    {
        return $this->belongsTo(Wallet::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function currency(): BelongsTo
    {
        return $this->belongsTo(Currency::class);
    }
}