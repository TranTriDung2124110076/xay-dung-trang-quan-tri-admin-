<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\WalletTransfer
 */
class WalletTransferResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'uuid' => $this->uuid,
            'user_id' => $this->user_id,
            'from_wallet_id' => $this->from_wallet_id,
            'to_wallet_id' => $this->to_wallet_id,
            'from_currency_id' => $this->from_currency_id,
            'to_currency_id' => $this->to_currency_id,
            'source_amount' => (string) $this->source_amount,
            'exchange_rate' => (string) $this->exchange_rate,
            'destination_amount' => (string) $this->destination_amount,
            'transfer_fee' => (string) $this->transfer_fee,
            'transfer_date' => $this->transfer_date?->toIso8601String(),
            'note' => $this->note,
            'version' => $this->version,
            'from_wallet' => new WalletResource($this->whenLoaded('fromWallet')),
            'to_wallet' => new WalletResource($this->whenLoaded('toWallet')),
            'from_currency' => new CurrencyResource($this->whenLoaded('fromCurrency')),
            'to_currency' => new CurrencyResource($this->whenLoaded('toCurrency')),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}