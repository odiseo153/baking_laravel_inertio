import { createEnumMetaGetter } from '@/lib/enum-meta';

/**
 * @see App\Enums\KycLevel
 */
export enum KycLevel {
    BASIC = 1,
    VERIFIED = 2,
    FULL = 3,
}

export const KycLevelLabel: Record<KycLevel, { label: string; color: string }> = {
    [KycLevel.BASIC]:    { label: 'Basic',    color: '#f59e42' }, // Orange-400
    [KycLevel.VERIFIED]: { label: 'Verified', color: '#2563eb' }, // Blue-600
    [KycLevel.FULL]:     { label: 'Full',     color: '#059669' }, // Emerald-600
};

export const KycLevelOptions = Object.values(KycLevel)
    .filter((v): v is KycLevel => typeof v === 'number')
    .map((v) => ({ value: v, label: KycLevelLabel[v].label }));

export const getKycLevelMeta = createEnumMetaGetter(KycLevel, KycLevelLabel);

/**
 * Espeja KycLevel::limitMultiplier().
 * FULL duplica los límites de transferencia.
 */
export const limitMultiplier: Record<KycLevel, number> = {
    [KycLevel.BASIC]: 1,
    [KycLevel.VERIFIED]: 1,
    [KycLevel.FULL]: 2,
};
