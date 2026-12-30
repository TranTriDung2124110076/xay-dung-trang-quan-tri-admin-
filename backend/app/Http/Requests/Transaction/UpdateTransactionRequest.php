<?php

namespace App\Http\Requests\Transaction;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'wallet_id' => ['sometimes', 'required', 'integer', 'exists:wallets,id'],
            'category_id' => ['sometimes', 'required', 'integer', 'exists:categories,id'],
            'type' => ['sometimes', 'required', Rule::in(['income', 'expense'])],
            'amount' => ['sometimes', 'required', 'numeric', 'gt:0', 'max:999999999999999'],
            'exchange_rate' => ['sometimes', 'nullable', 'numeric', 'gt:0'],
            'transaction_date' => ['sometimes', 'required', 'date'],
            'title' => ['sometimes', 'nullable', 'string', 'max:150'],
            'note' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'location' => ['sometimes', 'nullable', 'string', 'max:255'],
            'receipt' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'receipts' => ['nullable', 'array', 'max:5'],
            'receipts.*' => ['file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ];
    }
}