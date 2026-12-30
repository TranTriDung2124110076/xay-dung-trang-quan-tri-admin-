<?php

namespace App\Http\Requests\Sync;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PushSyncRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'device_uuid' => ['required', 'string', 'max:100'],
            'items' => ['required', 'array', 'min:1', 'max:200'],
            'items.*.idempotency_key' => ['required', 'uuid'],
            'items.*.entity_type' => [
                'required',
                Rule::in([
                    'wallet',
                    'category',
                    'transaction',
                    'wallet_transfer',
                    'budget',
                    'savings_goal',
                    'savings_contribution',
                    'recurring_transaction',
                ]),
            ],
            'items.*.entity_uuid' => ['required', 'uuid'],
            'items.*.operation' => ['required', Rule::in(['create', 'update', 'delete'])],
            'items.*.client_version' => ['nullable', 'integer', 'min:1'],
            'items.*.payload' => ['nullable', 'array'],
        ];
    }
}