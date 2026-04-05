<?php

namespace App\Enums;

enum UserStatus: int
{
    case ACTIVE = 1;
    case SUSPENDED = 2;
    case CLOSED = 3;

    public function label(): string
    {
        return match ($this) {
            UserStatus::ACTIVE => 'Active',
            UserStatus::SUSPENDED => 'Suspended',
            UserStatus::CLOSED => 'Closed',
        };
    }
}
