<?php

namespace App\Http\Requests\Savings;

use Illuminate\Foundation\Http\FormRequest;

class StoreSavingsGoalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'uuid' => ['nullable', 'uuid'],
            'name' => ['required', 'string', 'max:150'],
            'target_amount' => ['required', 'numeric', 'gt:0', 'max:999999999999999'],
            'current_amount' => ['nullable', 'numeric', 'min:0', 'max:999999999999999'],
            'currency_id' => ['nullable', 'integer', 'exists:currencies,id'],
            'wallet_id' => ['nullable', 'integer', 'exists:wallets,id'],
            'start_date' => ['nullable', 'date'],
            'deadline_date' => ['required', 'date'],
            'color' => ['nullable', 'string', 'max:20'],
            'icon' => ['nullable', 'string', 'max:50'],
            'note' => ['nullable', 'string', 'max:1000'],
        ];
    }
}