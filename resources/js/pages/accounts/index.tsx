import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { AccountEditModal } from '@/components/account-edit-modal';
import ConfirmDeleteDialog from '@/components/confirm-delete-dialog';
import { EnumTableCell } from '@/components/enum-badge';
import { ResourceActionsMenu } from '@/components/resource-actions-menu';
import { ScrollableTableShell } from '@/components/scrollable-table-shell';
import { SortableTh } from '@/components/sortable-th';
import { TableToolbar } from '@/components/table-toolbar';
import { AccountStatusOptions } from '@/enums/AccountStatus';
import { AccountTypeOptions } from '@/enums/AccountType';
import { useTableQuery } from '@/hooks/use-table-query';
import { ENTITY_ENUM_RESOLVERS } from '@/lib/entity-enum-columns';
import routes from '@/routes/accounts';

// ─── Types ────────────────────────────────────────────────────────────────────

type AccountRow = {
    id: string | number;
    [key: string]: unknown;
};

type PaginatedAccounts = {
    data: AccountRow[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

// ─── Filter definitions ───────────────────────────────────────────────────────

const FILTER_DEFINITIONS = [
    {
        key: 'status',
        label: 'Status',
        options: AccountStatusOptions.map((o) => ({ value: String(o.value), label: o.label })),
    },
    {
        key: 'type',
        label: 'Type',
        options: AccountTypeOptions.map((o) => ({ value: String(o.value), label: o.label })),
    },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AccountIndex({ items }: { items: PaginatedAccounts }) {
    const query = useTableQuery();
    const [deleteId, setDeleteId] = useState<string | number | null>(null);
    const [editAccountId, setEditAccountId] = useState<string | null>(null);

    function confirmDelete() {
        if (deleteId === null) {
            return;
        }

        const id = deleteId;
        setDeleteId(null);
        router.delete(routes.destroy.url(id));
    }

    const columns = items.data.length > 0 ? Object.keys(items.data[0]).filter((k) => k !== 'id') : [];

    return (
        <>
            <Head title="Accounts" />
            <ConfirmDeleteDialog
                open={deleteId !== null}
                onOpenChange={(open) => !open && setDeleteId(null)}
                title="Delete this account?"
                description="The account will be removed permanently. This action cannot be undone."
                confirmLabel="Delete account"
                onConfirm={confirmDelete}
            />
            <AccountEditModal
                accountId={editAccountId}
                open={editAccountId !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditAccountId(null);
                    }
                }}
            />

            <div className="flex min-w-0 flex-col gap-6 p-6">
                {/* ── Header ── */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Accounts</h1>
                        <p className="text-sm text-muted-foreground">
                            {items.total} total
                            {items.from != null && items.to != null && (
                                <> · showing {items.from}–{items.to}</>
                            )}
                        </p>
                    </div>
                    <Link
                        href={routes.create()}
                        className="inline-flex h-9 items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
                    >
                        + New
                    </Link>
                </div>

                {/* ── Toolbar: search · filters · per-page ── */}
                <TableToolbar
                    queryState={query.queryState}
                    onSearchChange={query.setSearch}
                    onFilterChange={query.setFilter}
                    onFilterClear={query.clearFilter}
                    onPerPageChange={query.setPerPage}
                    onReset={query.resetFilters}
                    activeFilterCount={query.activeFilterCount}
                    filterDefinitions={FILTER_DEFINITIONS}
                    searchPlaceholder="Search accounts…"
                />

                {/* ── Table ── */}
                <ScrollableTableShell>
                    <table className="w-full min-w-max text-sm">
                        <thead>
                            <tr className="border-b bg-muted/40">
                                <SortableTh
                                    field="id"
                                    activeSort={query.queryState.sort}
                                    sortDir={query.queryState.sortDir}
                                    onSort={query.setSort}
                                >
                                    ID
                                </SortableTh>
                                {columns.map((col) => (
                                    <SortableTh
                                        key={col}
                                        field={col}
                                        activeSort={query.queryState.sort}
                                        sortDir={query.queryState.sortDir}
                                        onSort={query.setSort}
                                    >
                                        {col.replace(/_/g, ' ')}

                                        
                                    </SortableTh>
                                ))}
                                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {items.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={columns.length + 2}
                                        className="px-4 py-10 text-center text-muted-foreground"
                                    >
                                        No records found.
                                    </td>
                                </tr>
                            ) : (
                                items.data.map((row) => (
                                    <tr key={String(row.id)} className="transition-colors hover:bg-muted/30">
                                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                            {String(row.id)}
                                        </td>
                                        {columns.map((col) => (
                                            <td key={col} className="px-4 py-3">
                                                <EnumTableCell
                                                    columnKey={col}
                                                    value={row[col]}
                                                    resolvers={ENTITY_ENUM_RESOLVERS.account}
                                                />
                                            </td>
                                        ))}
                                        <td className="px-4 py-3">
                                            <ResourceActionsMenu
                                                showHref={routes.show(row.id)}
                                                onEdit={() => setEditAccountId(String(row.id))}
                                                onDelete={() => setDeleteId(row.id)}
                                            />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </ScrollableTableShell>

                {/* ── Pagination ── */}
                {items.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>
                            Page {items.current_page} of {items.last_page}
                        </span>
                        <div className="flex gap-2">
                            {items.current_page > 1 && (
                                <button
                                    onClick={() => query.setPage(items.current_page - 1)}
                                    className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
                                >
                                    ← Previous
                                </button>
                            )}
                            {items.current_page < items.last_page && (
                                <button
                                    onClick={() => query.setPage(items.current_page + 1)}
                                    className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
                                >
                                    Next →
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

AccountIndex.layout = {
    breadcrumbs: [{ title: 'Accounts', href: routes.index() }],
};
