import { createEnumMetaGetter } from '@/lib/enum-meta';

/**
 * @see App\Enums\FeeType
 */
export enum FeeType {
    FLAT = 1,
    PERCENTAGE = 2,
}

export const FeeTypeLabel: Record<FeeType, { label: string; color: string }> = {
    [FeeType.FLAT]: { label: 'Flat', color: '#475569' },
    [FeeType.PERCENTAGE]: { label: 'Percentage', color: '#4f46e5' },
};

export const FeeTypeOptions = Object.values(FeeType)
    .filter((v): v is FeeType => typeof v === 'number')
    .map((v) => ({ value: v, label: FeeTypeLabel[v].label }));

export const getFeeTypeMeta = createEnumMetaGetter(FeeType, FeeTypeLabel);
