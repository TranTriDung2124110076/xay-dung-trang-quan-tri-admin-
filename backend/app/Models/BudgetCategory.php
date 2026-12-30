<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class BudgetCategory extends Model
{
    protected $fillable = [
        'uuid',
        'budget_id',
        'category_id',
        'limit_amount',
        'spent_amount',
        'warning_threshold',
        'is_warning_notified',
        'is_exceeded_notified',
    ];

    protected function casts(): array
    {
        return [
            'limit_amount' => 'decimal:4',
            'spent_amount' => 'decimal:4',
            'warning_threshold' => 'decimal:2',
            'is_warning_notified' => 'boolean',
            'is_exceeded_notified' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (BudgetCategory $item) {
            if (empty($item->uuid)) {
                $item->uuid = (string) Str::uuid();
            }
        });
    }

    public function budget(): BelongsTo
    {
        return $this->belongsTo(Budget::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }
}