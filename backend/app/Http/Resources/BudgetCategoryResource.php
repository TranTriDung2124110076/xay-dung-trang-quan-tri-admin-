<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\BudgetCategory
 */
class BudgetCategoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $limit = (float) $this->limit_amount;
        $spent = (float) $this->spent_amount;
        $remaining = $limit - $spent;
        $percent = $limit > 0 ? round(($spent / $limit) * 100, 2) : 0;

        return [
            'id' => $this->id,
            'uuid' => $this->uuid,
            'budget_id' => $this->budget_id,
            'category_id' => $this->category_id,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'limit_amount' => (string) $this->limit_amount,
            'spent_amount' => (string) $this->spent_amount,
            'remaining_amount' => number_format($remaining, 4, '.', ''),
            'usage_percent' => $percent,
            'warning_threshold' => (string) $this->warning_threshold,
            'is_warning' => $percent >= (float) $this->warning_threshold && $percent < 100,
            'is_exceeded' => $percent >= 100,
        ];
    }
}