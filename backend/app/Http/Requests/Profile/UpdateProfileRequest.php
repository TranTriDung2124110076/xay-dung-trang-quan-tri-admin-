<?php

namespace App\Http\Requests\Profile;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('email') && is_string($this->email)) {
            $this->merge(['email' => strtolower(trim($this->email))]);
        }
        if ($this->has('primary_currency_code') && is_string($this->primary_currency_code)) {
            $this->merge(['primary_currency_code' => strtoupper($this->primary_currency_code)]);
        }
    }

    public function rules(): array
    {
        $userId = $this->user()->id;

        return [
            'full_name' => ['sometimes', 'required', 'string', 'max:150'],
            'email' => ['sometimes', 'required', 'string', 'email', 'max:150', Rule::unique('users', 'email')->ignore($userId)],
            'phone' => ['sometimes', 'nullable', 'string', 'max:20', 'regex:/^[0-9+\-\s]{8,20}$/'],
            // Đổi tiền tệ chính chỉ ảnh hưởng cách quy đổi tổng tài sản; giao dịch cũ vẫn giữ tỷ giá lịch sử.
            'primary_currency_code' => [
                'sometimes', 'required', 'string',
                Rule::exists('currencies', 'code')->where('is_active', true),
            ],
        ];
    }
}
