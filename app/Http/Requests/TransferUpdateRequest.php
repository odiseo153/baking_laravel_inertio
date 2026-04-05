<?php

namespace App\Http\Requests;

use App\Enums\TransferStatus;
use App\Shared\Http\Requests\BaseFormRequest;
use Illuminate\Validation\Rules\Enum;

class TransferUpdateRequest extends BaseFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $rules = [
            'reference_code' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'source_account_id' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'destination_account_id' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'amount' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'currency' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'type' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'status' => ['nullable', new Enum(TransferStatus::class)],
            'failure_reason' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'fee' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'fee_type' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'description' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'scheduled_at' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'processed_at' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'expires_at' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'reversed_from_id' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
            'idempotency_key' => [
                0 => 'nullable',
                1 => 'string',
                2 => 'max:65535',
            ],
        ];

        return $rules;
    }
}
