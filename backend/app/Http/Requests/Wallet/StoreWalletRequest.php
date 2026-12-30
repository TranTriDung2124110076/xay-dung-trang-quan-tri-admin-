<?php

namespace App\Http\Requests\Wallet;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreWalletRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('currency_code') && is_string($this->currency_code)) {
            $this->merge(['currency_code' => strtoupper(trim($this->currency_code))]);
        }
    }

    public function rules(): array
    {
        return [
            'uuid' => ['nullable', 'uuid'],
            'name' => ['required', 'string', 'max:100'],
            'type' => ['required', Rule::in(['cash', 'bank', 'e_wallet', 'savings', 'other'])],
            'currency_id' => ['required_without:currency_code', 'nullable', 'integer', Rule::exists('currencies', 'id')->where('is_active', true)],
            'currency_code' => ['required_without:currency_id', 'nullable', 'string', Rule::exists('currencies', 'code')->where('is_active', true)],
            'initial_balance' => ['nullable', 'numeric', 'min:0', 'max:999999999999999'],
            'interest_rate' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'color' => ['nullable', 'string', 'max:20'],
            'icon' => ['nullable', 'string', 'max:50'],
            'note' => ['nullable', 'string', 'max:255'],
            'is_included_in_total' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
