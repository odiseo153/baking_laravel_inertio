<?php

namespace App\Enums;

enum ApprovalDecision: int
{
    case APPROVED = 1;
    case REJECTED = 2;

    public function label(): string
    {
        return match ($this) {
            ApprovalDecision::APPROVED => 'Approved',
            ApprovalDecision::REJECTED => 'Rejected',
        };
    }
}
