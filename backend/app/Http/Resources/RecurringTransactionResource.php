<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\RecurringTransaction
 */
class RecurringTransactionResource extends JsonResource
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
            'title' => $this->title,
            'type' => $this->type,
            'amount' => (string) $this->amount,
            'frequency' => $this->frequency,
            'interval_count' => $this->interval_count,
            'start_date' => $this->start_date?->toDateString(),
            'end_date' => $this->end_date?->toDateString(),
            'next_due_date' => $this->next_due_date?->toDateString(),
            'last_processed_date' => $this->last_processed_date?->toDateString(),
            'auto_create_transaction' => $this->auto_create_transaction,
            'is_active' => $this->is_active,
            'note' => $this->note,
            'version' => $this->version,
            'wallet' => new WalletResource($this->whenLoaded('wallet')),
            'category' => new CategoryResource($this->whenLoaded('category')),
            'currency' => new CurrencyResource($this->whenLoaded('currency')),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}