<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Currency
 */
class CurrencyResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isEnglish = app()->getLocale() === 'en';

        return [
            'id' => $this->id,
            'code' => $this->code,
            // Tên hiển thị theo ngôn ngữ đang chọn
            'name' => $isEnglish && $this->name_en ? $this->name_en : $this->name,
            'name_vi' => $this->name,
            'name_en' => $this->name_en,
            'symbol' => $this->symbol,
            'symbol_position' => $this->symbol_position,
            'decimal_places' => $this->decimal_places,
            'thousand_separator' => $this->thousand_separator,
            'decimal_separator' => $this->decimal_separator,
            'is_default' => $this->is_default,
            'is_active' => $this->is_active,
        ];
    }
}
