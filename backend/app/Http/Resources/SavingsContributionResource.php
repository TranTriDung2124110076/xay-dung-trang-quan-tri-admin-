<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\SavingsContribution
 */
class SavingsContributionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'uuid' => $this->uuid,
            'savings_goal_id' => $this->savings_goal_id,
            'from_wallet_id' => $this->from_wallet_id,
            'currency_id' => $this->currency_id,
            'amount' => (string) $this->amount,
            'exchange_rate' => (string) $this->exchange_rate,
            'goal_added_amount' => (string) $this->goal_added_amount,
            'contribution_date' => $this->contribution_date?->toIso8601String(),
            'note' => $this->note,
            'version' => $this->version,
            'from_wallet' => new WalletResource($this->whenLoaded('fromWallet')),
            'currency' => new CurrencyResource($this->whenLoaded('currency')),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}