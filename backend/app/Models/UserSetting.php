<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserSetting extends Model
{
    protected $fillable = [
        'user_id',
        'theme_mode',
        'language',
        'daily_reminder_enabled',
        'daily_reminder_time',
        'budget_alert_enabled',
        'budget_warning_threshold',
        'auto_sync_enabled',
    ];

    protected function casts(): array
    {
        return [
            'daily_reminder_enabled' => 'boolean',
            'budget_alert_enabled' => 'boolean',
            'budget_warning_threshold' => 'decimal:2',
            'auto_sync_enabled' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}