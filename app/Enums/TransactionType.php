<?php

namespace App\Enums;

enum TransactionType: int
{
    case DEBIT = 1;
    case CREDIT = 2;
    case FEE = 3;
    case REVERSAL = 4;

    public function label(): string
    {
        return match ($this) {
            TransactionType::DEBIT => 'Debit',
            TransactionType::CREDIT => 'Credit',
            TransactionType::FEE => 'Fee',
            TransactionType::REVERSAL => 'Reversal',
        };
    }

    public function affectsBalance(): string
    {
        return match ($this) {
            TransactionType::DEBIT, TransactionType::FEE => 'decrease',
            TransactionType::CREDIT, TransactionType::REVERSAL => 'increase',
        };
    }
}
