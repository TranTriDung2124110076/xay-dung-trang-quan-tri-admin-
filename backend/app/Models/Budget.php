<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Budget extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'uuid',
        'user_id',
        'currency_id',
        'wallet_id',
        'name',
        'month',
        'year',
        'start_date',
        'end_date',
        'total_limit',
        'spent_amount',
        'warning_threshold',
        'is_warning_notified',
        'is_exceeded_notified',
        'note',
        'version',
        'synced_at',
    ];

    protected function casts(): array
    {
        return [
            'month' => 'integer',
            'year' => 'integer',
            'start_date' => 'date',
            'end_date' => 'date',
            'total_limit' => 'decimal:4',
            'spent_amount' => 'decimal:4',
            'warning_threshold' => 'decimal:2',
            'is_warning_notified' => 'boolean',
            'is_exceeded_notified' => 'boolean',
            'version' => 'integer',
            'synced_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Budget $budget) {
            if (empty($budget->uuid)) {
                $budget->uuid = (string) Str::uuid();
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

    public function wallet(): BelongsTo
    {
        return $this->belongsTo(Wallet::class);
    }

    public function budgetCategories(): HasMany
    {
        return $this->hasMany(BudgetCategory::class);
    }
}