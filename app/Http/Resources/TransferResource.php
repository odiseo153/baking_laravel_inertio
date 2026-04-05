<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TransferResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'reference_code' => $this->reference_code,
            'source_account_owner' => ($this->sourceAccount->user?->name ?? '—').(' - '.$this->sourceAccount->account_number),
            'destination_account_owner' => ($this->destinationAccount->user?->name ?? '—').(' - '.$this->destinationAccount->account_number),
            'amount' => $this->amount,
            'type' => $this->type->label(),
            /** Valor entero del enum (alineado con `TransferStatus` en TS); no usar `->label()` aquí. */
            'status' => $this->status->name,
            'failure_reason' => $this->description,
            'fee' => $this->fee,
            'created_at' => $this->created_at?->format('m-d-Y H:i:s'),
        ];
    }
}
