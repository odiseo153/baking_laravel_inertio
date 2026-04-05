import { X } from 'lucide-react';
import { useId } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { SortDirection, TableQueryState } from '@/hooks/use-table-query';

// ─── Types ────────────────────────────────────────────────────────────────────

export type FilterOption = { value: string; label: string };

export type FilterDefinition = {
    /** Matches the Spatie filter key, e.g. 'status' → filter[status] */
    key: string;
    label: string;
    options: FilterOption[];
};

type Props = {
    queryState: TableQueryState;
    onSearchChange: (v: string) => void;
    onFilterChange: (key: string, value: string) => void;
    onFilterClear: (key: string) => void;
    onPerPageChange: (pp: number) => void;
    onReset: () => void;
    activeFilterCount: number;
    /** Extra enum / select filters rendered next to the search box */
    filterDefinitions?: FilterDefinition[];
    /** Available per-page options (default: 15, 25, 50, 100) */
    perPageOptions?: number[];
    searchPlaceholder?: string;
};

const DEFAULT_PER_PAGE_OPTIONS = [15, 25, 50, 100];

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Toolbar that wires a search box, optional enum filters and a per-page
 * selector to the `useTableQuery` hook. Renders active-filter badges with
 * individual clear buttons.
 */
export function TableToolbar({
    queryState,
    onSearchChange,
    onFilterChange,
    onFilterClear,
    onPerPageChange,
    onReset,
    activeFilterCount,
    filterDefinitions = [],
    perPageOptions = DEFAULT_PER_PAGE_OPTIONS,
    searchPlaceholder = 'Search…',
}: Props) {
    const searchId = useId();

    return (
        <div className="flex flex-col gap-3">
            {/* ── Controls row ── */}
            <div className="flex flex-wrap items-center gap-2">
                {/* Search */}
                <div className="relative flex-1 min-w-48">
                    <Input
                        id={searchId}
                        type="search"
                        placeholder={searchPlaceholder}
                        value={queryState.search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="pr-8"
                    />
                    {queryState.search && (
                        <button
                            type="button"
                            onClick={() => onSearchChange('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            aria-label="Clear search"
                        >
                            <X className="size-3.5" />
                        </button>
                    )}
                </div>

                {/* Enum / select filters */}
                {filterDefinitions.map((def) => (
                    <Select
                        key={def.key}
                        value={queryState.filters[def.key] ?? ''}
                        onValueChange={(v) => (v === '__all__' ? onFilterClear(def.key) : onFilterChange(def.key, v))}
                    >
                        <SelectTrigger size="default" className="w-40">
                            <SelectValue placeholder={def.label} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="__all__">All {def.label}</SelectItem>
                            {def.options.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                ))}

                {/* Spacer */}
                <div className="flex-1" />

                {/* Per-page */}
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <span className="hidden sm:inline">Rows</span>
                    <Select
                        value={String(queryState.perPage)}
                        onValueChange={(v) => onPerPageChange(Number(v))}
                    >
                        <SelectTrigger size="sm" className="w-20">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {perPageOptions.map((n) => (
                                <SelectItem key={n} value={String(n)}>
                                    {n}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Reset */}
                {activeFilterCount > 0 && (
                    <button
                        type="button"
                        onClick={onReset}
                        className="inline-flex h-9 items-center gap-1 rounded-md border px-3 text-sm text-muted-foreground hover:bg-muted"
                    >
                        <X className="size-3.5" />
                        Reset
                        <span className="ml-1 inline-flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                            {activeFilterCount}
                        </span>
                    </button>
                )}
            </div>

            {/* ── Active-filter badges ── */}
            {activeFilterCount > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {queryState.search && (
                        <FilterBadge label={`Search: "${queryState.search}"`} onRemove={() => onSearchChange('')} />
                    )}
                    {filterDefinitions
                        .filter((def) => queryState.filters[def.key])
                        .map((def) => {
                            const opt = def.options.find((o) => o.value === queryState.filters[def.key]);
                            return (
                                <FilterBadge
                                    key={def.key}
                                    label={`${def.label}: ${opt?.label ?? queryState.filters[def.key]}`}
                                    onRemove={() => onFilterClear(def.key)}
                                />
                            );
                        })}
                </div>
            )}
        </div>
    );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function FilterBadge({ label, onRemove }: { label: string; onRemove: () => void }) {
    return (
        <span className="inline-flex items-center gap-1 rounded-full border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {label}
            <button
                type="button"
                onClick={onRemove}
                className="ml-0.5 rounded-full p-0.5 hover:bg-foreground/10"
                aria-label={`Remove filter: ${label}`}
            >
                <X className="size-3" />
            </button>
        </span>
    );
}

// Re-export so pages only need one import
export type { SortDirection, TableQueryState };
