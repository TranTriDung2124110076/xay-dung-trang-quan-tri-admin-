<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\SavingsGoal
 */
class SavingsGoalResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $target = (float) $this->target_amount;
        $current = (float) $this->current_amount;
        $remaining = max(0, $target - $current);
        $percent = $target > 0 ? min(100, round(($current / $target) * 100, 2)) : 0;

        return [
            'id' => $this->id,
            'uuid' => $this->uuid,
            'user_id' => $this->user_id,
            'currency_id' => $this->currency_id,
            'wallet_id' => $this->wallet_id,
            'name' => $this->name,
            'target_amount' => (string) $this->target_amount,
            'current_amount' => (string) $this->current_amount,
            'remaining_amount' => number_format($remaining, 4, '.', ''),
            'progress_percent' => $percent,
            'start_date' => $this->start_date?->toDateString(),
            'deadline_date' => $this->deadline_date?->toDateString(),
            'color' => $this->color,
            'icon' => $this->icon,
            'status' => $this->status,
            'completed_at' => $this->completed_at?->toIso8601String(),
            'note' => $this->note,
            'version' => $this->version,
            'currency' => new CurrencyResource($this->whenLoaded('currency')),
            'wallet' => new WalletResource($this->whenLoaded('wallet')),
            'contributions' => SavingsContributionResource::collection($this->whenLoaded('contributions')),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}