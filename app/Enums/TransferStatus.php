<?php

namespace App\Enums;

enum TransferStatus: int
{
    case PENDING = 1;
    case PENDING_APPROVAL = 2;
    case PROCESSING = 3;
    case COMPLETED = 4;
    case FAILED = 5;
    case REVERSED = 6;

    public function label(): string
    {
        return match ($this) {
            TransferStatus::PENDING => 'Pending',
            TransferStatus::PENDING_APPROVAL => 'Pending Approval',
            TransferStatus::PROCESSING => 'Processing',
            TransferStatus::COMPLETED => 'Completed',
            TransferStatus::FAILED => 'Failed',
            TransferStatus::REVERSED => 'Reversed',
        };
    }

    public function isTerminal(): bool
    {
        return in_array($this, [TransferStatus::FAILED, TransferStatus::REVERSED]);
    }

    public function canReverse(): bool
    {
        return $this === TransferStatus::COMPLETED;
    }
}
