<?php

namespace App\Http\Requests\Wallet;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateWalletRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'type' => ['sometimes', 'required', Rule::in(['cash', 'bank', 'e_wallet', 'savings', 'other'])],
            'initial_balance' => ['sometimes', 'numeric', 'min:0', 'max:999999999999999'],
            'interest_rate' => ['sometimes', 'numeric', 'min:0', 'max:100'],
            'color' => ['sometimes', 'string', 'max:20'],
            'icon' => ['sometimes', 'string', 'max:50'],
            'note' => ['sometimes', 'nullable', 'string', 'max:255'],
            'is_included_in_total' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
