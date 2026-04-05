<?php

namespace App\Http\Requests;

use App\Enums\AccountStatus;
use App\Enums\AccountType;
use App\Shared\Http\Requests\BaseFormRequest;
use Illuminate\Validation\Rule;

class AccountStoreRequest extends BaseFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['nullable', 'string', 'max:255'],
            'account_number' => ['nullable', 'string', 'max:20', 'unique:accounts,account_number'],
            'user_id' => ['required', 'uuid', 'exists:users,id'],
            'type' => ['required', 'integer', Rule::enum(AccountType::class)],
            'balance' => ['required', 'numeric', 'min:0'],
            'frozen_balance' => ['required', 'numeric', 'min:0'],
            'status' => ['required', 'integer', Rule::enum(AccountStatus::class)],
            'daily_transfer_limit' => ['required', 'numeric', 'min:0'],
            'monthly_transfer_limit' => ['required', 'numeric', 'min:0'],
            'currency' => ['required', 'string', 'size:3'],
            'version' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
