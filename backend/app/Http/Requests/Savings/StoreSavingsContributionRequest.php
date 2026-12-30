<?php

namespace App\Http\Requests\Savings;

use Illuminate\Foundation\Http\FormRequest;

class StoreSavingsContributionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'uuid' => ['nullable', 'uuid'],
            'from_wallet_id' => ['nullable', 'integer', 'exists:wallets,id'],
            'amount' => ['required', 'numeric', 'gt:0', 'max:999999999999999'],
            'exchange_rate' => ['nullable', 'numeric', 'gt:0'],
            'contribution_date' => ['nullable', 'date'],
            'note' => ['nullable', 'string', 'max:255'],
        ];
    }
}