import { getAccountStatusMeta } from '@/enums/AccountStatus';
import { getAccountTypeMeta } from '@/enums/AccountType';
import { getKycLevelMeta } from '@/enums/KycLevel';
import { getTransferStatusMeta } from '@/enums/TransferStatus';
import { getTransferTypeMeta } from '@/enums/TransferType';
import { getUserRoleMeta } from '@/enums/UserRole';
import { getUserStatusMeta } from '@/enums/UserStatus';
import type { EnumMetaResolver } from '@/lib/enum-meta';

/**
 * Resolvers por nombre de columna para cada listado.
 * Añade aquí las columnas enum de cada entidad; el resto de celdas siguen siendo texto plano.
 */
export const ENTITY_ENUM_RESOLVERS: {
    account: Record<string, EnumMetaResolver>;
    transfer: Record<string, EnumMetaResolver>;
    user: Record<string, EnumMetaResolver>;
} = {
    account: {
        status: getAccountStatusMeta,
        type: getAccountTypeMeta,
    },
    transfer: {
        status: getTransferStatusMeta,
        type: getTransferTypeMeta,
    },
    user: {
        role: getUserRoleMeta,
        status: getUserStatusMeta,
        kyc_level: getKycLevelMeta,
    },
};
