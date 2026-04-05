import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, FileText } from 'lucide-react';
import { ResourceActionsMenu } from '@/components/resource-actions-menu';
import routes from '@/routes/transfers';

type Transfer = {
    id: string | number;
    [key: string]: unknown;
};

const FIELD_LABELS: Record<string, string> = {
    id: 'Transfer ID',
    reference_code: 'Reference Code',
    source_account_id: 'Source Account',
    destination_account_id: 'Destination Account',
    amount: 'Amount',
    currency: 'Currency',
    type: 'Transfer Type',
    status: 'Status',
    failure_reason: 'Failure Reason',
    fee: 'Commission Fee',
    fee_type: 'Fee Type',
    description: 'Description',
    scheduled_at: 'Scheduled At',
    processed_at: 'Processed At',
    expires_at: 'Expires At',
    reversed_from_id: 'Reversed From',
    idempotency_key: 'Idempotency Key',
    created_at: 'Created At',
    updated_at: 'Last Updated',
};

const STATUS_COLORS: Record<string, string> = {
    COMPLETED: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
    PENDING: 'bg-amber-100 text-amber-800 ring-amber-200',
    PENDING_APPROVAL: 'bg-orange-100 text-orange-800 ring-orange-200',
    PROCESSING: 'bg-blue-100 text-blue-800 ring-blue-200',
    FAILED: 'bg-red-100 text-red-800 ring-red-200',
    REVERSED: 'bg-slate-100 text-slate-700 ring-slate-200',
};

export default function TransferShow({ item }: { item: Transfer }) {
    function handleDelete() {
        if (!confirm('Delete this record?')) return;
        router.delete(routes.destroy.url(item.id), {
            onSuccess: () => router.visit(routes.index()),
        });
    }

    const itemData = item.data as Transfer;
    const status = String(itemData.status ?? '');
    const statusColor = STATUS_COLORS[status] ?? 'bg-slate-100 text-slate-700 ring-slate-200';

    const priorityFields = ['reference_code', 'amount', 'currency', 'status', 'type', 'fee'];
    const secondaryFields = Object.keys(itemData).filter(
        (k) => !priorityFields.includes(k) && k !== 'id',
    );

    return (
        <>
            <Head title="Transfer Details" />
            <div className="flex flex-col gap-6 p-6 max-w-3xl">

                {/* ── Nav ── */}
                <div className="flex items-center justify-between">
                    <Link
                        href={routes.index()}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Transfers
                    </Link>
                    <ResourceActionsMenu
                        editHref={routes.edit(itemData.id)}
                        onDelete={handleDelete}
                    />
                </div>

                {/* ── Header ── */}
                <div className="flex items-start gap-4">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                        <FileText className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-foreground">
                            Transfer Receipt
                        </h1>
                        {itemData.reference_code && (
                            <p className="mt-0.5 font-mono text-sm text-muted-foreground">
                                {String(itemData.reference_code)}
                            </p>
                        )}
                    </div>
                    {status && (
                        <div className="ml-auto shrink-0">
                            <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${statusColor}`}>
                                {status}
                            </span>
                        </div>
                    )}
                </div>

                {/* ── Key figures ── */}
                {(itemData.amount || itemData.fee) && (
                    <div className="grid grid-cols-3 gap-3">
                        {itemData.amount && (
                            <div className="rounded-xl border bg-card px-4 py-3 shadow-sm">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                    Amount
                                </p>
                                <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                                    {String(itemData.amount)}
                                    {itemData.currency ? ` ${String(itemData.currency)}` : ''}
                                </p>
                            </div>
                        )}
                        {itemData.fee !== undefined && (
                            <div className="rounded-xl border bg-card px-4 py-3 shadow-sm">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                    Fee
                                </p>
                                <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                                    {String(itemData.fee)}
                                </p>
                            </div>
                        )}
                        {itemData.type && (
                            <div className="rounded-xl border bg-card px-4 py-3 shadow-sm">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                    Type
                                </p>
                                <p className="mt-1 text-base font-bold text-foreground">
                                    {String(itemData.type)}
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* ── Full detail table ── */}
                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="border-b bg-muted/40 px-5 py-3">
                        <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                            Transfer Details
                        </p>
                    </div>
                    <dl className="divide-y">
                        {Object.entries(itemData).map(([key, value]) => (
                            <div key={key} className="flex items-baseline px-5 py-3">
                                <dt className="w-44 shrink-0 text-xs font-semibold text-muted-foreground">
                                    {FIELD_LABELS[key] ?? key.replace(/_/g, ' ')}
                                </dt>
                                <dd className={`text-sm ${key === 'id' || key === 'reference_code' || key === 'idempotency_key' ? 'font-mono text-xs' : ''} ${
                                    key === 'status'
                                        ? `inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${statusColor}`
                                        : 'text-foreground'
                                }`}>
                                    {value === null || value === '' ? (
                                        <span className="text-muted-foreground/50">—</span>
                                    ) : (
                                        String(value)
                                    )}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </>
    );
}

TransferShow.layout = {
    breadcrumbs: [{ title: 'Transfers', href: routes.index() }],
};
