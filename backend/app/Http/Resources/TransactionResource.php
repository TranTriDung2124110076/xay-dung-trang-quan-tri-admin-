<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Transaction
 */
class TransactionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'uuid' => $this->uuid,
            'user_id' => $this->user_id,
            'wallet_id' => $this->wallet_id,
            'category_id' => $this->category_id,
            'currency_id' => $this->currency_id,
            'primary_currency_id' => $this->primary_currency_id,
            'type' => $this->type,
            'amount' => (string) $this->amount,
            'exchange_rate' => (string) $this->exchange_rate,
            'converted_amount' => (string) $this->converted_amount,
            'transaction_date' => $this->transaction_date?->toIso8601String(),
            'title' => $this->title,
            'note' => $this->note,
            'location' => $this->location,
            'recurring_transaction_id' => $this->recurring_transaction_id,
            'created_offline' => $this->created_offline,
            'version' => $this->version,
            'wallet' => new WalletResource($this->whenLoaded('wallet')),
            'category' => new CategoryResource($this->whenLoaded('category')),
            'currency' => new CurrencyResource($this->whenLoaded('currency')),
            'primary_currency' => new CurrencyResource($this->whenLoaded('primaryCurrency')),
            'images' => TransactionImageResource::collection($this->whenLoaded('images')),
            'synced_at' => $this->synced_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}