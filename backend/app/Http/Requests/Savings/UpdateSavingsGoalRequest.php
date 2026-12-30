<?php

namespace App\Http\Requests\Savings;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSavingsGoalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'target_amount' => ['sometimes', 'required', 'numeric', 'gt:0', 'max:999999999999999'],
            'deadline_date' => ['sometimes', 'required', 'date'],
            'wallet_id' => ['sometimes', 'nullable', 'integer', 'exists:wallets,id'],
            'color' => ['sometimes', 'string', 'max:20'],
            'icon' => ['sometimes', 'string', 'max:50'],
            'status' => ['sometimes', Rule::in(['in_progress', 'completed', 'cancelled'])],
            'note' => ['sometimes', 'nullable', 'string', 'max:1000'],
        ];
    }
}