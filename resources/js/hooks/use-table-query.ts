/* eslint-disable @stylistic/padding-line-between-statements */
/* eslint-disable curly */
import { router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export type SortDirection = 'asc' | 'desc';

export type TableQueryState = {
    /** Value of filter[search] */
    search: string;
    /** Arbitrary filter[key]=value pairs (excluding search) */
    filters: Record<string, string>;
    /** Active sort field, null = no explicit sort (backend default applies) */
    sort: string | null;
    sortDir: SortDirection;
    page: number;
    perPage: number;
};

export type UseTableQueryReturn = {
    queryState: TableQueryState;
    /** Update filter[search] (debounced navigation) */
    setSearch: (value: string) => void;
    /** Update a single filter[key]=value */
    setFilter: (key: string, value: string) => void;
    /** Remove a single filter key */
    clearFilter: (key: string) => void;
    /**
     * Toggle sort: same field → flip direction; different field → asc.
     * Passes `sort=field` or `sort=-field` to Spatie.
     */
    setSort: (field: string) => void;
    setPage: (page: number) => void;
    setPerPage: (perPage: number) => void;
    /** Clear search + all filters, reset page to 1 */
    resetFilters: () => void;
    /** Number of active filters (search + named filters combined) */
    activeFilterCount: number;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Parse current URL search string into a structured TableQueryState.
 * Understands Spatie Query Builder's `filter[field]=value` convention.
 */
function parseQueryState(search: string): TableQueryState {
    const params = new URLSearchParams(search);
    const filters: Record<string, string> = {};
    let searchStr = '';

    for (const [key, value] of params.entries()) {
        const match = key.match(/^filter\[(.+)\]$/);
        if (match && value !== '') {
            if (match[1] === 'search') {
                searchStr = value;
            } else {
                filters[match[1]] = value;
            }
        }
    }

    const rawSort = params.get('sort') ?? null;
    let sort: string | null = null;
    let sortDir: SortDirection = 'asc';
    if (rawSort) {
        if (rawSort.startsWith('-')) {
            sort = rawSort.slice(1);
            sortDir = 'desc';
        } else {
            sort = rawSort;
        }
    }

    return {
        search: searchStr,
        filters,
        sort,
        sortDir,
        page: Math.max(1, parseInt(params.get('page') ?? '1', 10)),
        perPage: Math.max(1, parseInt(params.get('per_page') ?? '15', 10)),
    };
}

/**
 * Serialize a TableQueryState back into a flat record accepted by `router.get()`.
 * Omits empty/default values to keep the URL clean.
 */
function buildParams(state: TableQueryState): Record<string, string | number> {
    const params: Record<string, string | number> = {};

    if (state.search) params['filter[search]'] = state.search;

    for (const [key, value] of Object.entries(state.filters)) {
        if (value !== '') params[`filter[${key}]`] = value;
    }

    if (state.sort) {
        params['sort'] = state.sortDir === 'desc' ? `-${state.sort}` : state.sort;
    }

    if (state.page > 1) params['page'] = state.page;
    params['per_page'] = state.perPage;

    return params;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Manages filter / sort / pagination state that maps 1-to-1 with Spatie
 * Query Builder's URL convention. Any change navigates via `router.get()` with
 * `preserveState + replace` so the browser history stays clean.
 *
 * @example
 * ```tsx
 * const query = useTableQuery();
 * // then pass query.queryState / setters to <TableToolbar> and <SortableTh>
 * ```
 */
export function useTableQuery(options: { debounceMs?: number } = {}): UseTableQueryReturn {
    const { debounceMs = 400 } = options;
    const inertiaPage = usePage();

    const [queryState, setQueryState] = useState<TableQueryState>(() =>
        parseQueryState(typeof window !== 'undefined' ? window.location.search : ''),
    );

    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Stable base URL (pathname only) used for all navigations.
    const baseUrl = useMemo(
        () => (typeof window !== 'undefined' ? window.location.pathname : inertiaPage.url.split('?')[0]),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [],
    );

    // Keep state in sync when Inertia performs a server-driven navigation.
    useEffect(() => { 
        setQueryState(parseQueryState(window.location.search));
    }, [inertiaPage.url]);

    const navigate = useCallback(
        (newState: TableQueryState, debounced = false) => {
            const go = () => router.get(baseUrl, buildParams(newState), { preserveState: true, replace: true });
            if (debounced) {
                if (debounceRef.current) clearTimeout(debounceRef.current);
                debounceRef.current = setTimeout(go, debounceMs);
            } else {
                if (debounceRef.current) clearTimeout(debounceRef.current);
                go();
            }
        },
        [baseUrl, debounceMs],
    );

    const setSearch = useCallback(
        (value: string) => {
            const next = { ...queryState, search: value, page: 1 };
            setQueryState(next);
            navigate(next, true);
        },
        [queryState, navigate],
    );

    const setFilter = useCallback(
        (key: string, value: string) => {
            const next = { ...queryState, filters: { ...queryState.filters, [key]: value }, page: 1 };
            setQueryState(next);
            navigate(next);
        },
        [queryState, navigate],
    );

    const clearFilter = useCallback(
        (key: string) => {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { [key]: _removed, ...rest } = queryState.filters;
            const next = { ...queryState, filters: rest, page: 1 };
            setQueryState(next);
            navigate(next);
        },
        [queryState, navigate],
    );

    const setSort = useCallback(
        (field: string) => {
            const isSame = queryState.sort === field;
            const newDir: SortDirection = isSame && queryState.sortDir === 'asc' ? 'desc' : 'asc';
            const next = { ...queryState, sort: field, sortDir: newDir, page: 1 };
            setQueryState(next);
            navigate(next);
        },
        [queryState, navigate],
    );

    const setPage = useCallback(
        (p: number) => {
            const next = { ...queryState, page: p };
            setQueryState(next);
            navigate(next);
        },
        [queryState, navigate],
    );

    const setPerPage = useCallback(
        (pp: number) => {
            const next = { ...queryState, perPage: pp, page: 1 };
            setQueryState(next);
            navigate(next);
        },
        [queryState, navigate],
    );

    const resetFilters = useCallback(() => {
        const next: TableQueryState = {
            search: '',
            filters: {},
            sort: null,
            sortDir: 'asc',
            page: 1,
            perPage: queryState.perPage,
        };
        setQueryState(next);
        navigate(next);
    }, [queryState.perPage, navigate]);

    const activeFilterCount = useMemo(
        () => (queryState.search ? 1 : 0) + Object.values(queryState.filters).filter(Boolean).length,
        [queryState.search, queryState.filters],
    );

    return {
        queryState,
        setSearch,
        setFilter,
        clearFilter,
        setSort,
        setPage,
        setPerPage,
        resetFilters,
        activeFilterCount,
    };
}
