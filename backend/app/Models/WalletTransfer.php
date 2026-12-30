<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class WalletTransfer extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'uuid',
        'user_id',
        'from_wallet_id',
        'to_wallet_id',
        'from_currency_id',
        'to_currency_id',
        'source_amount',
        'exchange_rate',
        'destination_amount',
        'transfer_fee',
        'transfer_date',
        'note',
        'version',
        'synced_at',
    ];

    protected function casts(): array
    {
        return [
            'source_amount' => 'decimal:4',
            'exchange_rate' => 'decimal:8',
            'destination_amount' => 'decimal:4',
            'transfer_fee' => 'decimal:4',
            'transfer_date' => 'datetime',
            'version' => 'integer',
            'synced_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (WalletTransfer $transfer) {
            if (empty($transfer->uuid)) {
                $transfer->uuid = (string) Str::uuid();
            }
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function fromWallet(): BelongsTo
    {
        return $this->belongsTo(Wallet::class, 'from_wallet_id');
    }

    public function toWallet(): BelongsTo
    {
        return $this->belongsTo(Wallet::class, 'to_wallet_id');
    }

    public function fromCurrency(): BelongsTo
    {
        return $this->belongsTo(Currency::class, 'from_currency_id');
    }

    public function toCurrency(): BelongsTo
    {
        return $this->belongsTo(Currency::class, 'to_currency_id');
    }
}