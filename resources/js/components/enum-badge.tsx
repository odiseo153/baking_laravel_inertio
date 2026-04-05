import { Badge } from '@/components/ui/badge';
import type { EnumMeta, EnumMetaResolver } from '@/lib/enum-meta';

export type { EnumMeta, EnumMetaResolver } from '@/lib/enum-meta';

export function EnumBadge({ meta }: { meta: EnumMeta | null }) {
    if (!meta) {
        return <span className="text-muted-foreground">—</span>;
    }

    return (
        <Badge
            variant="default"
            className="border-0 text-white"
            style={{ backgroundColor: meta.color }}
        >
            {meta.label}
        </Badge>
    );
}

export function EnumTableCell({
    columnKey,
    value,
    resolvers,
}: {
    columnKey: string;
    value: unknown;
    resolvers: Record<string, EnumMetaResolver> | undefined;
}) {
    const resolve = resolvers?.[columnKey];

    if (resolve) {
        return <EnumBadge meta={resolve(value)} />;
    }

    return <>{String(value ?? '—')}</>;
}
