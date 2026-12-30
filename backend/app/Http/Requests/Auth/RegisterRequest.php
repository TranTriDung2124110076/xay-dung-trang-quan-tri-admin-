<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RegisterRequest extends FormRequest
{
    use AuthRules;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'username' => is_string($this->username) ? trim($this->username) : $this->username,
            'email' => is_string($this->email) ? strtolower(trim($this->email)) : $this->email,
            'primary_currency_code' => is_string($this->primary_currency_code) ? strtoupper($this->primary_currency_code) : $this->primary_currency_code,
        ]);
    }

    public function rules(): array
    {
        return array_merge([
            'username' => ['required', 'string', 'min:4', 'max:50', 'regex:/^[a-zA-Z0-9_.]+$/', 'unique:users,username'],
            'email' => ['required', 'string', 'email', 'max:150', 'unique:users,email'],
            'full_name' => ['required', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:20', 'regex:/^[0-9+\-\s]{8,20}$/'],
            'password' => ['required', 'string', 'confirmed', $this->strongPassword()],
            'primary_currency_code' => [
                'nullable', 'string',
                Rule::exists('currencies', 'code')->where('is_active', true),
            ],
            'language' => ['nullable', Rule::in(config('app.supported_locales', ['vi', 'en']))],
        ], $this->deviceRules());
    }

    public function messages(): array
    {
        return [
            'username.regex' => __('messages.validation.username_format'),
        ];
    }
}
