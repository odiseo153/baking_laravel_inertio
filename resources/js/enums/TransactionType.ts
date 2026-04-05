import { createEnumMetaGetter } from '@/lib/enum-meta';

/**
 * @see App\Enums\TransactionType
 */
export enum TransactionType {
    DEBIT = 1,
    CREDIT = 2,
    FEE = 3,
    REVERSAL = 4,
}

export const TransactionTypeLabel: Record<TransactionType, { label: string; color: string }> = {
    [TransactionType.DEBIT]: { label: 'Debit', color: '#dc2626' },
    [TransactionType.CREDIT]: { label: 'Credit', color: '#16a34a' },
    [TransactionType.FEE]: { label: 'Fee', color: '#d97706' },
    [TransactionType.REVERSAL]: { label: 'Reversal', color: '#7c3aed' },
};

export const TransactionTypeOptions = Object.values(TransactionType)
    .filter((v): v is TransactionType => typeof v === 'number')
    .map((v) => ({ value: v, label: TransactionTypeLabel[v].label }));

export const getTransactionTypeMeta = createEnumMetaGetter(TransactionType, TransactionTypeLabel);

/** Espeja TransactionType::affectsBalance() */
export type BalanceEffect = 'increase' | 'decrease';

export const affectsBalance: Record<TransactionType, BalanceEffect> = {
    [TransactionType.DEBIT]: 'decrease',
    [TransactionType.CREDIT]: 'increase',
    [TransactionType.FEE]: 'decrease',
    [TransactionType.REVERSAL]: 'increase',
};
