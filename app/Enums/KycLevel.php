<?php

namespace App\Enums;

enum KycLevel: int
{
    case BASIC = 1;
    case VERIFIED = 2;
    case FULL = 3;

    public function label(): string
    {
        return match ($this) {
            KycLevel::BASIC => 'Basic',
            KycLevel::VERIFIED => 'Verified',
            KycLevel::FULL => 'Full',
        };
    }

    /**
     * Multiplicador de límites según nivel KYC.
     * FULL duplica los límites de transferencia.
     */
    public function limitMultiplier(): int
    {
        return match ($this) {
            KycLevel::BASIC, KycLevel::VERIFIED => 1,
            KycLevel::FULL => 2,
        };
    }
}
