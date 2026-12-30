<?php

namespace App\Http\Resources;

use App\Models\Wallet;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Wallet
 */
class WalletResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'uuid' => $this->uuid,
            'user_id' => $this->user_id,
            'name' => $this->name,
            'type' => $this->type,
            'initial_balance' => (string) $this->initial_balance,
            'current_balance' => (string) $this->current_balance,
            'interest_rate' => (string) $this->interest_rate,
            'accrued_interest' => (string) $this->accrued_interest,
            'color' => $this->color,
            'icon' => $this->icon,
            'note' => $this->note,
            'is_included_in_total' => $this->is_included_in_total,
            'is_active' => $this->is_active,
            'currency_id' => $this->currency_id,
            'currency' => new CurrencyResource($this->whenLoaded('currency')),
            'version' => $this->version,
            'synced_at' => $this->synced_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
