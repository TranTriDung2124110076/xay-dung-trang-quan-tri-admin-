<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Category
 */
class CategoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isEnglish = app()->getLocale() === 'en';

        return [
            'id' => $this->id,
            'uuid' => $this->uuid,
            'user_id' => $this->user_id,
            'parent_id' => $this->parent_id,
            // Tự động hiển thị tên danh mục theo chế độ chọn ngôn ngữ (vi / en)
            'name' => $isEnglish && $this->name_en ? $this->name_en : $this->name,
            'name_vi' => $this->name,
            'name_en' => $this->name_en,
            'type' => $this->type,
            'icon' => $this->icon,
            'color' => $this->color,
            'is_system' => $this->is_system,
            'is_active' => $this->is_active,
            'sort_order' => $this->sort_order,
            'version' => $this->version,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}