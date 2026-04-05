import { createEnumMetaGetter } from '@/lib/enum-meta';

/**
 * @see App\Enums\TransferType
 */
export enum TransferType {
    INTERNAL = 1,
    EXTERNAL = 2,
    WIRE = 3,
}

export const TransferTypeLabel: Record<TransferType, { label: string; color: string }> = {
    [TransferType.INTERNAL]: { label: 'Internal', color: '#0d9488' },
    [TransferType.EXTERNAL]: { label: 'External', color: '#2563eb' },
    [TransferType.WIRE]: { label: 'Wire', color: '#ca8a04' },
};

export const TransferTypeOptions = Object.values(TransferType)
    .filter((v): v is TransferType => typeof v === 'number')
    .map((v) => ({ value: v, label: TransferTypeLabel[v].label }));

/** Resuelve label/color desde el valor numérico del API o desde el texto de `->label()` en PHP. */
export const getTransferTypeMeta = createEnumMetaGetter(TransferType, TransferTypeLabel);

/**
 * Espeja TransferType::calculateFee().
 * INTERNAL: sin comisión.
 * EXTERNAL: 0.5 % del monto, mínimo $0.25, máximo $15.00.
 * WIRE: $5.00 flat + 0.2 % del monto.
 */
export const calculateFee = (type: TransferType, amount: number): number => {
    switch (type) {
        case TransferType.INTERNAL:
            return 0;
        case TransferType.EXTERNAL:
            return Math.min(15, Math.max(0.25, Math.round(amount * 0.005 * 100) / 100));
        case TransferType.WIRE:
            return Math.round((5 + amount * 0.002) * 100) / 100;
    }
};
