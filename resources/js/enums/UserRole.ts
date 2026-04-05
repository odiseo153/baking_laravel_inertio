import { createEnumMetaGetter } from '@/lib/enum-meta';

/**
 * @see App\Enums\UserRole
 */
export enum UserRole {
    ROLE_USER = 1,
    ROLE_ADMIN = 2,
    ROLE_AUDITOR = 3,
}

export const UserRoleLabel: Record<UserRole, { label: string; color: string }> = {
    [UserRole.ROLE_USER]:   { label: 'User',    color: '#2563eb' },    // Blue-600
    [UserRole.ROLE_ADMIN]:  { label: 'Admin',   color: '#922016' },    // Red-700
    [UserRole.ROLE_AUDITOR]:{ label: 'Auditor', color: '#059669' },    // Emerald-600
};

export const UserRoleOptions = Object.values(UserRole)
    .filter((v): v is UserRole => typeof v === 'number')
    .map((v) => ({ value: v, label: UserRoleLabel[v].label }));

export const getUserRoleMeta = createEnumMetaGetter(UserRole, UserRoleLabel);
