import { createEnumMetaGetter } from '@/lib/enum-meta';

/**
 * @see App\Enums\TransferStatus
 */
export enum TransferStatus {
    PENDING = 1,
    PENDING_APPROVAL = 2,
    PROCESSING = 3,
    COMPLETED = 4,
    FAILED = 5,
    REVERSED = 6,
}

export const TransferStatusLabel: Record<TransferStatus, { label: string; color: string }> = {
    [TransferStatus.PENDING]: { label: 'Pending', color: '#d97706' },
    [TransferStatus.PENDING_APPROVAL]: { label: 'Pending Approval', color: '#ea580c' },
    [TransferStatus.PROCESSING]: { label: 'Processing', color: '#2563eb' },
    [TransferStatus.COMPLETED]: { label: 'Completed', color: '#16a34a' },
    [TransferStatus.FAILED]: { label: 'Failed', color: '#dc2626' },
    [TransferStatus.REVERSED]: { label: 'Reversed', color: '#7c3aed' },
};

export const TransferStatusOptions = Object.values(TransferStatus)
    .filter((v): v is TransferStatus => typeof v === 'number')
    .map((v) => ({ value: v, label: TransferStatusLabel[v].label }));

/** Resuelve label/color desde el valor numérico del API o desde el texto de `->label()` en PHP. */
export const getTransferStatusMeta = createEnumMetaGetter(TransferStatus, TransferStatusLabel);

/** Espeja TransferStatus::isTerminal() */
export const isTerminal = (status: TransferStatus): boolean =>
    status === TransferStatus.FAILED || status === TransferStatus.REVERSED;

/** Espeja TransferStatus::canReverse() */
export const canReverse = (status: TransferStatus): boolean =>
    status === TransferStatus.COMPLETED;
