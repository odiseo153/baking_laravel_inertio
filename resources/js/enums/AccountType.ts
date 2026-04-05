import { createEnumMetaGetter } from '@/lib/enum-meta';

/**
 * @see App\Enums\AccountType
 */
export enum AccountType {
    CHECKING = 1,
    SAVINGS = 2,
    BUSINESS = 3,
}

export const AccountTypeLabel: Record<AccountType, { label: string; color: string }> = {
    [AccountType.CHECKING]: { label: 'Checking', color: '#2563eb' },
    [AccountType.SAVINGS]: { label: 'Savings', color: '#059669' },
    [AccountType.BUSINESS]: { label: 'Business', color: '#7c3aed' },
};

export const AccountTypeOptions = Object.values(AccountType)
    .filter((v): v is AccountType => typeof v === 'number')
    .map((v) => ({ value: v, label: AccountTypeLabel[v].label }));

export const getAccountTypeMeta = createEnumMetaGetter(AccountType, AccountTypeLabel);

/** Espeja AccountType::dailyLimit() */
export const dailyLimit: Record<AccountType, number> = {
    [AccountType.CHECKING]: 5_000,
    [AccountType.SAVINGS]: 2_000,
    [AccountType.BUSINESS]: 50_000,
};

/** Espeja AccountType::monthlyLimit() */
export const monthlyLimit: Record<AccountType, number> = {
    [AccountType.CHECKING]: 50_000,
    [AccountType.SAVINGS]: 20_000,
    [AccountType.BUSINESS]: 500_000,
};

/** Espeja AccountType::approvalThreshold() */
export const approvalThreshold: Record<AccountType, number> = {
    [AccountType.CHECKING]: 3_000,
    [AccountType.SAVINGS]: 1_500,
    [AccountType.BUSINESS]: 25_000,
};
