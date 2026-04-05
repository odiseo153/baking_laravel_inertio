import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowDownLeft,
    ArrowLeft,
    ArrowUpRight,
    Snowflake,
} from 'lucide-react';
import { useState } from 'react';
import ConfirmDeleteDialog from '@/components/confirm-delete-dialog';
import { EnumTableCell } from '@/components/enum-badge';
import { ResourceActionsMenu } from '@/components/resource-actions-menu';
import { ScrollableTableShell } from '@/components/scrollable-table-shell';
import { ENTITY_ENUM_RESOLVERS } from '@/lib/entity-enum-columns';
import routes from '@/routes/accounts';
import transferRoutes from '@/routes/transfers';

type AccountDetail = {
    id: string;
    account_number: string;
    owner: string;
    type: string;
    status: string;
    balance: string | number;
    available_balance: string | number;
    frozen_balance: string | number;
    currency: string;
    created_at?: string;
};

type TransferRow = {
    id: string;
    reference_code: string;
    direction: 'sent' | 'received';
    source_account_owner: string;
    destination_account_owner: string;
    amount: string | number;
    type: string;
    status: number;
    fee: string | number;
    created_at?: string;
    [key: string]: unknown;
};

type PaginatedTransfers = {
    data: TransferRow[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    next_page_url: string | null;
    prev_page_url: string | null;
};

function formatMoney(value: string | number, currency: string) {
    const n = Number.parseFloat(String(value));

    if (Number.isNaN(n)) {
        return `${value} ${currency}`;
    }

    return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
    }).format(n);
}

const TYPE_LABEL: Record<string, string> = {
    CHECKING: 'Checking Account',
    SAVINGS: 'Savings Account',
    BUSINESS: 'Business Account',
};

export default function AccountShow({
    item,
    transfers,
}: {
    item: AccountDetail;
    transfers: PaginatedTransfers;
}) {
    const [deleteOpen, setDeleteOpen] = useState(false);

    function confirmDelete() {
        setDeleteOpen(false);
        router.delete(routes.destroy.url(item.id), {
            onSuccess: () => router.visit(routes.index()),
        });
    }

    const isFrozen = item.status === 'FROZEN';

    return (
        <>
            <Head title={`Account ${item.account_number}`} />
            <ConfirmDeleteDialog
                open={deleteOpen}
                onOpenChange={setDeleteOpen}
                title="Close this account?"
                description="The account will be removed permanently. This action cannot be undone."
                confirmLabel="Close account"
                onConfirm={confirmDelete}
            />

            <div className="flex min-w-0 flex-col gap-8 p-6 ">

                {/* ── Nav bar ── */}
                <div className="flex items-center justify-between">
                    <Link
                        href={routes.index()}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Accounts
                    </Link>
                    <ResourceActionsMenu
                        editHref={routes.edit(item.id)}
                        onDelete={() => setDeleteOpen(true)}
                    />
                </div>

                {/* ── Account card ── */}
                <div
                    className="relative overflow-hidden rounded-2xl p-8 text-white shadow-lg"
                    style={{
                        background: 'linear-gradient(135deg, oklch(0.22 0.09 255) 0%, oklch(0.32 0.11 248) 100%)',
                    }}
                >
                    {/* Decorative circles */}
                    <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/5" />
                    <div className="absolute -bottom-6 -right-4 h-32 w-32 rounded-full bg-white/5" />

                    <div className="relative z-10">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/60">
                                    {TYPE_LABEL[item.type] ?? item.type}
                                </p>
                                <p className="mt-1 font-mono text-sm text-white/70 tracking-wider">
                                    {item.account_number}
                                </p>
                            </div>
                            {isFrozen && (
                                <div className="flex items-center gap-1.5 rounded-full bg-blue-400/20 px-3 py-1 text-xs font-semibold text-blue-200 ring-1 ring-blue-300/30">
                                    <Snowflake className="h-3 w-3" />
                                    Frozen
                                </div>
                            )}
                            {!isFrozen && (
                                <div className="flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-300/30">
                                    {item.status}
                                </div>
                            )}
                        </div>

                        <div className="mt-6">
                            <p className="text-sm text-white/60">Available balance</p>
                            <p className="mt-1 text-4xl font-bold tabular-nums tracking-tight">
                                {formatMoney(item.available_balance, item.currency)}
                            </p>
                        </div>

                        <div className="mt-6 flex gap-6">
                            <div>
                                <p className="text-[10px] uppercase tracking-wider text-white/50">Book Balance</p>
                                <p className="mt-0.5 text-sm font-semibold tabular-nums">
                                    {formatMoney(item.balance, item.currency)}
                                </p>
                            </div>
                            <div>
                                <p className="text-[10px] uppercase tracking-wider text-white/50">Frozen</p>
                                <p className="mt-0.5 text-sm font-semibold tabular-nums">
                                    {formatMoney(item.frozen_balance, item.currency)}
                                </p>
                            </div>
                            <div>
                                <p className="text-[10px] uppercase tracking-wider text-white/50">Currency</p>
                                <p className="mt-0.5 text-sm font-semibold">{item.currency}</p>
                            </div>
                        </div>

                        <p className="mt-4 text-xs text-white/40">
                            Holder: {item.owner}
                            {item.created_at ? ` · Opened ${item.created_at}` : ''}
                        </p>
                    </div>
                </div>

                {/* ── Transfers section ── */}
                <section className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-semibold tracking-tight">Transaction History</h2>
                            <p className="text-sm text-muted-foreground">
                                {transfers.total} movement{transfers.total !== 1 ? 's' : ''} on this account
                            </p>
                        </div>
                        <Link
                            href={transferRoutes.create.url()}
                            className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                        >
                            New Transfer
                        </Link>
                    </div>

                    <ScrollableTableShell>
                        <table className="w-full min-w-max text-sm">
                            <thead>
                                <tr className="border-b bg-muted/40 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    <th className="px-4 py-3">Reference</th>
                                    <th className="px-4 py-3">Direction</th>
                                    <th className="px-4 py-3">From</th>
                                    <th className="px-4 py-3">To</th>
                                    <th className="px-4 py-3 text-right">Amount</th>
                                    <th className="px-4 py-3">Type</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Fee</th>
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {transfers.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={10}
                                            className="px-4 py-12 text-center text-sm text-muted-foreground"
                                        >
                                            No transactions on this account yet.
                                        </td>
                                    </tr>
                                ) : (
                                    transfers.data.map((row) => (
                                        <tr
                                            key={row.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                                {row.reference_code}
                                            </td>
                                            <td className="px-4 py-3">
                                                {row.direction === 'sent' ? (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-600">
                                                        <ArrowUpRight className="h-3 w-3" />
                                                        Sent
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
                                                        <ArrowDownLeft className="h-3 w-3" />
                                                        Received
                                                    </span>
                                                )}
                                            </td>
                                            <td className="max-w-[12rem] truncate px-4 py-3 text-xs text-muted-foreground">
                                                {row.source_account_owner}
                                            </td>
                                            <td className="max-w-[12rem] truncate px-4 py-3 text-xs text-muted-foreground">
                                                {row.destination_account_owner}
                                            </td>
                                            <td className={`px-4 py-3 text-right font-semibold tabular-nums ${row.direction === 'sent' ? 'text-red-600' : 'text-emerald-600'
                                                }`}>
                                                {row.direction === 'sent' ? '−' : '+'}
                                                {String(row.amount)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <EnumTableCell
                                                    columnKey="type"
                                                    value={row.type}
                                                    resolvers={ENTITY_ENUM_RESOLVERS.transfer}
                                                />
                                            </td>
                                            <td className="px-4 py-3">
                                                <EnumTableCell
                                                    columnKey="status"
                                                    value={row.status}
                                                    resolvers={ENTITY_ENUM_RESOLVERS.transfer}
                                                />
                                            </td>
                                            <td className="px-4 py-3 text-right text-xs text-muted-foreground">
                                                {String(row.fee)}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                                                {row.created_at ?? '—'}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <Link
                                                    href={transferRoutes.show.url(row.id)}
                                                    className="text-xs font-medium text-primary hover:underline underline-offset-2"
                                                >
                                                    Details
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </ScrollableTableShell>

                    {transfers.last_page > 1 && (
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <span>
                                Page {transfers.current_page} of {transfers.last_page}
                            </span>
                            <div className="flex gap-2">
                                {transfers.prev_page_url && (
                                    <Link
                                        href={transfers.prev_page_url}
                                        className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted transition-colors"
                                    >
                                        ← Previous
                                    </Link>
                                )}
                                {transfers.next_page_url && (
                                    <Link
                                        href={transfers.next_page_url}
                                        className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted transition-colors"
                                    >
                                        Next →
                                    </Link>
                                )}
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

AccountShow.layout = {
    breadcrumbs: [{ title: 'Accounts', href: routes.index() }],
};
