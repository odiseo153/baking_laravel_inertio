import { createEnumMetaGetter } from '@/lib/enum-meta';

/**
 * @see App\Enums\AccountStatus
 */
export enum AccountStatus {
    ACTIVE = 1,
    FROZEN = 2,
    CLOSED = 3,
}

export const AccountStatusLabel: Record<AccountStatus, { label: string; color: string }> = {
    [AccountStatus.ACTIVE]: { label: 'Active', color: '#16a34a' },
    [AccountStatus.FROZEN]: { label: 'Frozen', color: '#0284c7' },
    [AccountStatus.CLOSED]: { label: 'Closed', color: '#52525b' },
};

export const AccountStatusOptions = Object.values(AccountStatus)
    .filter((v): v is AccountStatus => typeof v === 'number')
    .map((v) => ({ value: v, label: AccountStatusLabel[v].label }));

export const getAccountStatusMeta = createEnumMetaGetter(AccountStatus, AccountStatusLabel);

/** Espeja AccountStatus::canSend() */
export const canSend = (status: AccountStatus): boolean => status === AccountStatus.ACTIVE;

/** Espeja AccountStatus::canReceive() */
export const canReceive = (status: AccountStatus): boolean => status !== AccountStatus.CLOSED;
