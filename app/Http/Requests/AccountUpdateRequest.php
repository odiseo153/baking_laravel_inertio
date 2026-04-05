<?php

namespace App\Http\Requests;

use App\Shared\Http\Requests\BaseFormRequest;

class AccountUpdateRequest extends BaseFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $rules = [
            'account_number' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'user_id' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'type' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'balance' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'frozen_balance' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'status' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'daily_transfer_limit' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'monthly_transfer_limit' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'currency' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'version' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
        ];

        return $rules;
    }
}
