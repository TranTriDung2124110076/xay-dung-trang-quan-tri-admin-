<?php

namespace App\Http\Requests\Budget;

use Illuminate\Foundation\Http\FormRequest;

class StoreBudgetRequest extends FormRequest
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
            'month' => ['required', 'integer', 'min:1', 'max:12'],
            'year' => ['required', 'integer', 'min:2020', 'max:2100'],
            'total_limit' => ['required', 'numeric', 'gt:0', 'max:999999999999999'],
            'warning_threshold' => ['nullable', 'numeric', 'min:1', 'max:100'],
            'wallet_id' => ['nullable', 'integer', 'exists:wallets,id'],
            'currency_id' => ['nullable', 'integer', 'exists:currencies,id'],
            'note' => ['nullable', 'string', 'max:1000'],
            'categories' => ['nullable', 'array'],
            'categories.*.category_id' => ['required_with:categories', 'integer', 'exists:categories,id'],
            'categories.*.limit_amount' => ['required_with:categories', 'numeric', 'gt:0'],
            'categories.*.warning_threshold' => ['nullable', 'numeric', 'min:1', 'max:100'],
        ];
    }
}