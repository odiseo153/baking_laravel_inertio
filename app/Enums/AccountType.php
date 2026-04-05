<?php

namespace App\Enums;

enum AccountType: int
{
    case CHECKING = 1;
    case SAVINGS = 2;
    case BUSINESS = 3;

    public function label(): string
    {
        return match ($this) {
            AccountType::CHECKING => 'Checking',
            AccountType::SAVINGS => 'Savings',
            AccountType::BUSINESS => 'Business',
        };
    }

    public function dailyLimit(): float
    {
        return match ($this) {
            AccountType::CHECKING => 8000.00,
            AccountType::SAVINGS => 6000.00,
            AccountType::BUSINESS => 80000.00,
        };
    }

    public function monthlyLimit(): float
    {
        return match ($this) {
            AccountType::CHECKING => 50000.00,
            AccountType::SAVINGS => 20000.00,
            AccountType::BUSINESS => 500000.00,
        };
    }

    public function approvalThreshold(): float
    {
        return match ($this) {
            AccountType::CHECKING => 3000.00,
            AccountType::SAVINGS => 1500.00,
            AccountType::BUSINESS => 25000.00,
        };
    }
}
