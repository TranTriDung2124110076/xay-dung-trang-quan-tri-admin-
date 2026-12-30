<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class SavingsGoal extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'uuid',
        'user_id',
        'currency_id',
        'wallet_id',
        'name',
        'target_amount',
        'current_amount',
        'start_date',
        'deadline_date',
        'color',
        'icon',
        'status',
        'completed_at',
        'note',
        'version',
        'synced_at',
    ];

    protected function casts(): array
    {
        return [
            'target_amount' => 'decimal:4',
            'current_amount' => 'decimal:4',
            'start_date' => 'date',
            'deadline_date' => 'date',
            'completed_at' => 'datetime',
            'version' => 'integer',
            'synced_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (SavingsGoal $goal) {
            if (empty($goal->uuid)) {
                $goal->uuid = (string) Str::uuid();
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

    public function contributions(): HasMany
    {
        return $this->hasMany(SavingsContribution::class);
    }
}