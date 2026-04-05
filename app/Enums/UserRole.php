<?php

namespace App\Enums;

enum UserRole: int
{
    case ROLE_USER = 1;
    case ROLE_ADMIN = 2;
    case ROLE_AUDITOR = 3;

    public function label(): string
    {
        return match ($this) {
            UserRole::ROLE_USER => 'User',
            UserRole::ROLE_ADMIN => 'Admin',
            UserRole::ROLE_AUDITOR => 'Auditor',
        };
    }
}
