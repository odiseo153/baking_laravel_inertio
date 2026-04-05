<?php

namespace App\Enums;

enum AccountStatus: int
{
    case ACTIVE = 1;
    case FROZEN = 2;
    case CLOSED = 3;

    public function label(): string
    {
        return match ($this) {
            AccountStatus::ACTIVE => 'Active',
            AccountStatus::FROZEN => 'Frozen',
            AccountStatus::CLOSED => 'Closed',
        };
    }

    public function canSend(): bool
    {
        return $this === AccountStatus::ACTIVE;
    }

    public function canReceive(): bool
    {
        return $this !== AccountStatus::CLOSED;
    }
}
