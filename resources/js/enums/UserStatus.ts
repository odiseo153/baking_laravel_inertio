import { createEnumMetaGetter } from '@/lib/enum-meta';

/**
 * @see App\Enums\UserStatus
 */
export enum UserStatus {
    ACTIVE = 1,
    SUSPENDED = 2,
    CLOSED = 3,
}

export const UserStatusLabel: Record<UserStatus, { label: string; color: string }> = {
    [UserStatus.ACTIVE]: { label: 'Active', color: '#16a34a' },
    [UserStatus.SUSPENDED]: { label: 'Suspended', color: '#d97706' },
    [UserStatus.CLOSED]: { label: 'Closed', color: '#52525b' },
};

export const UserStatusOptions = Object.values(UserStatus)
    .filter((v): v is UserStatus => typeof v === 'number')
    .map((v) => ({ value: v, label: UserStatusLabel[v].label }));

export const getUserStatusMeta = createEnumMetaGetter(UserStatus, UserStatusLabel);
