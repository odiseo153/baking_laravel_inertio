<?php

namespace App\Enums;

enum TransferType: int
{
    case INTERNAL = 1;
    case EXTERNAL = 2;
    case WIRE = 3;

    public function label(): string
    {
        return match ($this) {
            TransferType::INTERNAL => 'Internal',
            TransferType::EXTERNAL => 'External',
            TransferType::WIRE => 'Wire',
        };
    }

    /**
     * Calcula la comisión según el tipo de transferencia.
     * INTERNAL: sin comisión.
     * EXTERNAL: 0.5% del monto, mínimo $0.25, máximo $15.00.
     * WIRE: $5.00 flat + 0.2% del monto.
     */
    public function calculateFee(float $amount): float
    {
        return match ($this) {
            TransferType::INTERNAL => 0.00,
            TransferType::EXTERNAL => min(15.00, max(0.25, round($amount * 0.005, 2))),
            TransferType::WIRE => round(5.00 + ($amount * 0.002), 2),
        };
    }
}
