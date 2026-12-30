<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Budget
 */
class BudgetResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $limit = (float) $this->total_limit;
        $spent = (float) $this->spent_amount;
        $remaining = $limit - $spent;
        $percent = $limit > 0 ? round(($spent / $limit) * 100, 2) : 0;

        return [
            'id' => $this->id,
            'uuid' => $this->uuid,
            'user_id' => $this->user_id,
            'currency_id' => $this->currency_id,
            'wallet_id' => $this->wallet_id,
            'name' => $this->name,
            'month' => $this->month,
            'year' => $this->year,
            'start_date' => $this->start_date?->toDateString(),
            'end_date' => $this->end_date?->toDateString(),
            'total_limit' => (string) $this->total_limit,
            'spent_amount' => (string) $this->spent_amount,
            'remaining_amount' => number_format($remaining, 4, '.', ''),
            'usage_percent' => $percent,
            'warning_threshold' => (string) $this->warning_threshold,
            'is_warning' => $percent >= (float) $this->warning_threshold && $percent < 100,
            'is_exceeded' => $percent >= 100,
            'note' => $this->note,
            'version' => $this->version,
            'currency' => new CurrencyResource($this->whenLoaded('currency')),
            'wallet' => new WalletResource($this->whenLoaded('wallet')),
            'categories' => BudgetCategoryResource::collection($this->whenLoaded('budgetCategories')),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}