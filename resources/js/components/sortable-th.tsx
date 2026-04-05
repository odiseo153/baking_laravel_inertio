import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { SortDirection } from '@/hooks/use-table-query';

type Props = {
    /** Spatie sort field name passed to setSort (e.g. 'created_at') */
    field: string;
    /** Currently active sort field from queryState.sort */
    activeSort: string | null;
    /** Current sort direction from queryState.sortDir */
    sortDir: SortDirection;
    /** Called with the field name when the header is clicked */
    onSort: (field: string) => void;
    children: ReactNode;
    className?: string;
};

/**
 * A `<th>` that drives Spatie sort params through `useTableQuery`.
 * Clicking once sorts ascending; clicking again flips to descending.
 *
 * @example
 * ```tsx
 * <SortableTh field="created_at" activeSort={query.queryState.sort} sortDir={query.queryState.sortDir} onSort={query.setSort}>
 *   Created
 * </SortableTh>
 * ```
 */
export function SortableTh({ field, activeSort, sortDir, onSort, children, className }: Props) {
    const isActive = activeSort === field;

    return (
        <th
            className={cn(
                'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground',
                'select-none cursor-pointer whitespace-nowrap',
                'hover:text-foreground transition-colors',
                className,
            )}
            onClick={() => onSort(field)}
            aria-sort={isActive ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
        >
            <span className="inline-flex items-center gap-1">
                {children}
                {isActive ? (
                    sortDir === 'asc' ? (
                        <ArrowUp className="size-3.5 text-primary" />
                    ) : (
                        <ArrowDown className="size-3.5 text-primary" />
                    )
                ) : (
                    <ArrowUpDown className="size-3.5 opacity-30" />
                )}
            </span>
        </th>
    );
}
