<?php

namespace App\Http\Requests\Budget;

use Illuminate\Foundation\Http\FormRequest;

class UpdateBudgetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'total_limit' => ['sometimes', 'required', 'numeric', 'gt:0', 'max:999999999999999'],
            'warning_threshold' => ['sometimes', 'numeric', 'min:1', 'max:100'],
            'wallet_id' => ['sometimes', 'nullable', 'integer', 'exists:wallets,id'],
            'note' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'categories' => ['sometimes', 'array'],
            'categories.*.category_id' => ['required_with:categories', 'integer', 'exists:categories,id'],
            'categories.*.limit_amount' => ['required_with:categories', 'numeric', 'gt:0'],
            'categories.*.warning_threshold' => ['nullable', 'numeric', 'min:1', 'max:100'],
        ];
    }
}