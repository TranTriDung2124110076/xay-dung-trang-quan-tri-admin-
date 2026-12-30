<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Notification
 */
class NotificationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isEnglish = app()->getLocale() === 'en';

        return [
            'id' => $this->id,
            'uuid' => $this->uuid,
            'type' => $this->type,
            // Tự động trả về tiêu đề và nội dung thông báo theo ngôn ngữ đang chọn (vi / en)
            'title' => ($isEnglish && $this->title_en) ? $this->title_en : $this->title,
            'message' => ($isEnglish && $this->message_en) ? $this->message_en : $this->message,
            'title_vi' => $this->title,
            'title_en' => $this->title_en,
            'message_vi' => $this->message,
            'message_en' => $this->message_en,
            'reference_type' => $this->reference_type,
            'reference_uuid' => $this->reference_uuid,
            'is_read' => $this->is_read,
            'read_at' => $this->read_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}