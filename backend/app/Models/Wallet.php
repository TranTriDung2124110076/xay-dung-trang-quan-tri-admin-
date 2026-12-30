<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Wallet extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'uuid',
        'user_id',
        'currency_id',
        'name',
        'type',
        'initial_balance',
        'current_balance',
        'interest_rate',
        'accrued_interest',
        'interest_last_accrued_on',
        'color',
        'icon',
        'note',
        'is_included_in_total',
        'is_active',
        'version',
        'synced_at',
    ];

    protected function casts(): array
    {
        return [
            'initial_balance' => 'decimal:4',
            'current_balance' => 'decimal:4',
            'interest_rate' => 'decimal:2',
            'accrued_interest' => 'decimal:4',
            'interest_last_accrued_on' => 'date',
            'is_included_in_total' => 'boolean',
            'is_active' => 'boolean',
            'version' => 'integer',
            'synced_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Wallet $wallet) {
            if (empty($wallet->uuid)) {
                $wallet->uuid = (string) Str::uuid();
            }
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function currency(): BelongsTo
    {
        return $this->belongsTo(Currency::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }
}
