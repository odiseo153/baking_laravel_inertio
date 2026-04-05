/**
 * Metadatos de presentación para enums (label + color).
 * Usar con `createEnumMetaGetter` y `EnumBadge` / `EnumTableCell`.
 */
export type EnumMeta = { label: string; color: string };

export type EnumMetaResolver = (value: unknown) => EnumMeta | null;

/**
 * Genera un resolver que acepta valores del API (número, string numérico o texto de `->label()` en PHP).
 */
export function createEnumMetaGetter<E extends number>(
    enumObject: Record<string, E | string>,
    labelMap: Record<E, EnumMeta>,
): EnumMetaResolver {
    const numericValues = Object.values(enumObject).filter(
        (v): v is E => typeof v === 'number',
    );

    return (value: unknown): EnumMeta | null => {
        if (value === null || value === undefined) {
            return null;
        }

        if (typeof value === 'number' && value in labelMap) {
            return labelMap[value as E];
        }

        if (typeof value === 'string') {
            const trimmed = value.trim();

            if (/^\d+$/.test(trimmed)) {
                const n = Number.parseInt(trimmed, 10);

                if (n in labelMap) {
                    return labelMap[n as E];
                }
            }

            for (const v of numericValues) {
                if (labelMap[v].label === value) {
                    return labelMap[v];
                }
            }
        }

        return null;
    };
}
