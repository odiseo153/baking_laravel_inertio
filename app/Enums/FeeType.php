<?php

namespace App\Enums;

enum FeeType: int
{
    case FLAT = 1;
    case PERCENTAGE = 2;

    public function label(): string
    {
        return match ($this) {
            FeeType::FLAT => 'Flat',
            FeeType::PERCENTAGE => 'Percentage',
        };
    }
}
