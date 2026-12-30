<?php

namespace App\Http\Requests\Transfer;

use Illuminate\Foundation\Http\FormRequest;

class StoreTransferRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'uuid' => ['nullable', 'uuid'],
            'from_wallet_id' => ['required', 'integer', 'exists:wallets,id'],
            'to_wallet_id' => ['required', 'integer', 'exists:wallets,id', 'different:from_wallet_id'],
            'source_amount' => ['required', 'numeric', 'gt:0', 'max:999999999999999'],
            'exchange_rate' => ['nullable', 'numeric', 'gt:0'],
            'destination_amount' => ['nullable', 'numeric', 'gt:0'],
            'transfer_fee' => ['nullable', 'numeric', 'min:0', 'max:999999999999999'],
            'transfer_date' => ['required', 'date'],
            'note' => ['nullable', 'string', 'max:1000'],
        ];
    }
}