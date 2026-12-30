<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SyncLog extends Model
{
    protected $fillable = [
        'user_id',
        'device_uuid',
        'idempotency_key',
        'entity_type',
        'entity_uuid',
        'operation',
        'client_version',
        'server_version',
        'status',
        'client_payload',
        'conflict_server_snapshot',
        'error_message',
        'processed_at',
    ];

    protected function casts(): array
    {
        return [
            'client_version' => 'integer',
            'server_version' => 'integer',
            'client_payload' => 'array',
            'conflict_server_snapshot' => 'array',
            'processed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}