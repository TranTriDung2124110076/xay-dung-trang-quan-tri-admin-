<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class SavingsContribution extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'uuid',
        'savings_goal_id',
        'user_id',
        'from_wallet_id',
        'currency_id',
        'amount',
        'exchange_rate',
        'goal_added_amount',
        'contribution_date',
        'note',
        'version',
        'synced_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:4',
            'exchange_rate' => 'decimal:8',
            'goal_added_amount' => 'decimal:4',
            'contribution_date' => 'datetime',
            'version' => 'integer',
            'synced_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (SavingsContribution $contrib) {
            if (empty($contrib->uuid)) {
                $contrib->uuid = (string) Str::uuid();
            }
        });
    }

    public function savingsGoal(): BelongsTo
    {
        return $this->belongsTo(SavingsGoal::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function fromWallet(): BelongsTo
    {
        return $this->belongsTo(Wallet::class, 'from_wallet_id');
    }

    public function currency(): BelongsTo
    {
        return $this->belongsTo(Currency::class);
    }
}