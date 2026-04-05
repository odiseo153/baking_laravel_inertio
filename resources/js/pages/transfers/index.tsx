import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { EnumTableCell } from '@/components/enum-badge';
import { ResourceActionsMenu } from '@/components/resource-actions-menu';
import { ScrollableTableShell } from '@/components/scrollable-table-shell';
import { TransferEditModal } from '@/components/transfer-edit-modal';
import { TransferStatus } from '@/enums/TransferStatus';
import { ENTITY_ENUM_RESOLVERS } from '@/lib/entity-enum-columns';
import { Message } from '@/lib/Message';
import routes from '@/routes/transfers';

function firstInertiaError(errors: Record<string, string | string[]>): string {
    for (const v of Object.values(errors)) {
        if (typeof v === 'string' && v.length > 0) {
            return v;
        }

        if (Array.isArray(v) && v[0]) {
            return String(v[0]);
        }
    }

    return 'No se pudo actualizar.';
}

type TransferRow = {
    id: string | number;
    [key: string]: unknown;
};

type Paginated = {
    data: TransferRow[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    next_page_url: string | null;
    prev_page_url: string | null;
};

export default function TransferIndex({ items }: { items: Paginated }) {
    const [editTransferId, setEditTransferId] = useState<string | null>(null);

    function handleDelete(id: string | number) {
        if (!confirm('Are you sure?')) {
            return;
        }

        router.delete(routes.destroy.url(id));
    }

    function handleChangeStatus(id: string | number, status: number) {
        router.put(
            routes.update.url(id),
            { status },
            {
                preserveScroll: true,
                onSuccess: () => {
                    Message.successMessage('Estado de la transferencia actualizado.');
                },
                onError: (errors) => {
                    Message.errorModal(firstInertiaError(errors));
                },
            },
        );
    }

    const columns = items.data.length > 0
        ? Object.keys(items.data[0]).filter((k) => k !== 'id')
        : [];

    return (
        <>
            <Head title="Transfers" />
            <TransferEditModal
                transferId={editTransferId}
                open={editTransferId !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditTransferId(null);
                    }
                }}
            />
            <div className="flex min-w-0 flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Transfers</h1>
                        <p className="text-sm text-muted-foreground">
                            {items.total} total · page {items.current_page} of {items.last_page}
                        </p>
                    </div>
                    <Link
                        href={routes.create()}
                        className="inline-flex h-9 items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
                    >
                        + New
                    </Link>
                </div>

                <ScrollableTableShell>
                    <table className="w-full min-w-max text-sm">
                        <thead>
                            <tr className="border-b bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                <th className="px-4 py-3">ID</th>
                                {columns.map((col) => (
                                    <th key={col} className="px-4 py-3">{col.replace(/_/g, ' ')}</th>
                                ))}
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {items.data.length === 0 ? (
                                <tr>
                                    <td colSpan={columns.length + 2} className="px-4 py-10 text-center text-muted-foreground">
                                        No records found.
                                    </td>
                                </tr>
                            ) : (
                                items.data.map((row) => (
                                    <tr key={String(row.id)} className="transition-colors hover:bg-muted/30">
                                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{String(row.id)}</td>
                                        {columns.map((col) =>
                                            col === 'status' ? (
                                                <td key={col} className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <EnumTableCell
                                                            columnKey={col}
                                                            value={row[col]}
                                                            resolvers={ENTITY_ENUM_RESOLVERS.transfer}
                                                        />
                                                        <ResourceActionsMenu
                                                            extraItems={[
                                                                {
                                                                    id: 'completed',
                                                                    type: 'button',
                                                                    label: 'Completed',
                                                                    show: row[col] === TransferStatus.PROCESSING || row[col] === TransferStatus.PENDING_APPROVAL,
                                                                    onSelect: () => handleChangeStatus(row.id, TransferStatus.COMPLETED),
                                                                },
                                                                {
                                                                    id: 'reversed',
                                                                    type: 'button',
                                                                    label: 'Reversed',
                                                                    show: row[col] === TransferStatus.COMPLETED,
                                                                    onSelect: () => handleChangeStatus(row.id, TransferStatus.REVERSED),
                                                                },
                                                                {
                                                                    id: 'pending_approval',
                                                                    type: 'button',
                                                                    label: 'Pending Approval',
                                                                    show: row[col] === TransferStatus.PENDING,
                                                                    onSelect: () => handleChangeStatus(row.id, TransferStatus.PENDING_APPROVAL),
                                                                },
                                                            ]}
                                                        />
                                                    </div>
                                                </td>
                                            ) : (
                                                <td key={col} className="px-4 py-3">
                                                    <EnumTableCell
                                                        columnKey={col}
                                                        value={row[col]}
                                                        resolvers={ENTITY_ENUM_RESOLVERS.transfer}
                                                    />
                                                </td>
                                            )
                                        )}
                                        <td className="px-4 py-3">
                                            <ResourceActionsMenu
                                                onDelete={() => handleDelete(row.id)}
                                            />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </ScrollableTableShell>

                {items.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>Page {items.current_page} of {items.last_page}</span>
                        <div className="flex gap-2">
                            {items.prev_page_url && (
                                <Link href={items.prev_page_url} className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
                                    ← Previous
                                </Link>
                            )}
                            {items.next_page_url && (
                                <Link href={items.next_page_url} className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
                                    Next →
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

TransferIndex.layout = {
    breadcrumbs: [{ title: 'Transfers', href: routes.index() }],
};
