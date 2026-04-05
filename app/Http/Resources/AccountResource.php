<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AccountResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'account_number' => $this->account_number,
            'owner' => $this->user->name,
            'type' => $this->type->label(),
            'status' => $this->status->label(),
            'balance' => $this->balance,
            'available_balance' => $this->available_balance,
            'frozen_balance' => $this->frozen_balance,
            'currency' => $this->currency,
            'created_at' => $this->created_at?->format('d-m-Y H:i:s'),
        ];
    }
}
