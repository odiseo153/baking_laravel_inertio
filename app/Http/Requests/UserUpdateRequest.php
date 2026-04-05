<?php

namespace App\Http\Requests;

use App\Shared\Http\Requests\BaseFormRequest;

class UserUpdateRequest extends BaseFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $rules = [
            'name' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'username' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'email' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'email_verified_at' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'two_factor_secret' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'two_factor_recovery_codes' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'two_factor_confirmed_at' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'role' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'status' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'kyc_level' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'password' => ['nullable', 'string', 'min:8'],
        ];

        return $rules;
    }
}
