<?php

namespace App\Http\Requests\Profile;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'theme_mode' => ['sometimes', 'required', Rule::in(['light', 'dark', 'system'])],
            'language' => ['sometimes', 'required', Rule::in(config('app.supported_locales', ['vi', 'en']))],
            'daily_reminder_enabled' => ['sometimes', 'required', 'boolean'],
            'daily_reminder_time' => ['sometimes', 'required', 'date_format:H:i'],
            'budget_alert_enabled' => ['sometimes', 'required', 'boolean'],
            'budget_warning_threshold' => ['sometimes', 'required', 'numeric', 'min:1', 'max:100'],
            'auto_sync_enabled' => ['sometimes', 'required', 'boolean'],
        ];
    }
}
