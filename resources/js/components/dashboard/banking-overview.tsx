import { Link } from '@inertiajs/react';
import {
    ArrowDownLeft,
    ArrowLeftRight,
    ArrowRight,
    ArrowUpRight,
    Building2,
    CreditCard,
    Shield,
    TrendingUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import accountsRoutes from '@/routes/accounts';
import transfersRoutes from '@/routes/transfers';

export type BankingOverviewProps = {
    stats: {
        account_count: number;
        transfer_count: number;
        balances_by_currency: Record<string, string>;
    };
    member: {
        kyc_level: string;
        role: string;
        status: string;
    };
    accounts: Array<{
        id: string;
        account_number: string;
        type: string;
        status: string;
        balance: string;
        available_balance: string;
        currency: string;
    }>;
    recent_transfers: Array<{
        id: string;
        reference_code: string;
        amount: string;
        currency: string;
        type: string;
        status: string;
        fee: string;
        direction: 'sent' | 'received';
        counterparty: string;
        created_at: string | null;
    }>;
};

function formatMoney(amount: string, currency: string) {
    const n = Number.parseFloat(amount);
    if (Number.isNaN(n)) return `${amount} ${currency}`;
    return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
    }).format(n);
}

const KYC_COLORS: Record<string, string> = {
    BASIC: 'bg-amber-100 text-amber-800 border-amber-200',
    VERIFIED: 'bg-blue-100 text-blue-800 border-blue-200',
    FULL: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

const STATUS_COLORS: Record<string, string> = {
    COMPLETED: 'bg-emerald-100 text-emerald-800',
    PENDING: 'bg-amber-100 text-amber-800',
    PENDING_APPROVAL: 'bg-orange-100 text-orange-800',
    PROCESSING: 'bg-blue-100 text-blue-800',
    FAILED: 'bg-red-100 text-red-800',
    REVERSED: 'bg-slate-100 text-slate-700',
};

const ACCOUNT_TYPE_LABEL: Record<string, string> = {
    CHECKING: 'Checking',
    SAVINGS: 'Savings',
    BUSINESS: 'Business',
};

export function BankingOverviewSection({
    bankingOverview,
}: {
    bankingOverview: BankingOverviewProps;
}) {
    const { stats, member, accounts, recent_transfers } = bankingOverview;
    const kycColor = KYC_COLORS[member.kyc_level] ?? 'bg-slate-100 text-slate-700 border-slate-200';

    return (
        <div className="space-y-8 ">

            {/* ── Summary stats ── */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card className="border shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Accounts
                        </CardTitle>
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold tabular-nums text-foreground">
                            {stats.account_count}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">Active banking products</p>
                    </CardContent>
                </Card>

                <Card className="border shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Transactions
                        </CardTitle>
                        <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold tabular-nums text-foreground">
                            {stats.transfer_count}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">All-time transfers</p>
                    </CardContent>
                </Card>

                <Card className="border shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Verification
                        </CardTitle>
                        <Shield className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="mt-1">
                            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${kycColor}`}>
                                KYC {member.kyc_level}
                            </span>
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground capitalize">
                            {member.role.replace('ROLE_', '')} · {member.status}
                        </p>
                    </CardContent>
                </Card>

                <Card className="border shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Quick Actions
                        </CardTitle>
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2 pt-1">
                        <Link
                            href={transfersRoutes.create.url()}
                            className="inline-flex items-center justify-center rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                        >
                            New Transfer
                        </Link>
                        <Link
                            href={accountsRoutes.create.url()}
                            className="inline-flex items-center justify-center rounded-md border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
                        >
                            Open Account
                        </Link>
                    </CardContent>
                </Card>
            </div>

            {/* ── Balances by currency ── */}
            {Object.keys(stats.balances_by_currency).length > 0 && (
                <div>
                    <div className="mb-3 flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        <h3 className="text-sm font-semibold text-foreground">
                            Total Available Balance
                        </h3>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {Object.entries(stats.balances_by_currency).map(([currency, amount]) => (
                            <div
                                key={currency}
                                className="rounded-lg border bg-card px-5 py-3 shadow-sm"
                            >
                                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
                                    {currency}
                                </p>
                                <p className="mt-0.5 text-2xl font-bold tabular-nums text-foreground">
                                    {formatMoney(amount, currency)}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── Your accounts ── */}
            <div>
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-semibold text-foreground">Your Accounts</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Tap an account to view details and transaction history
                        </p>
                    </div>
                    <Link
                        href={accountsRoutes.myAccounts()}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                    >
                        Manage <ArrowRight className="h-3 w-3" />
                    </Link>
                </div>

                {accounts.length === 0 ? (
                    <div className="rounded-xl border border-dashed bg-muted/30 py-10 text-center">
                        <Building2 className="mx-auto mb-3 h-8 w-8 text-muted-foreground/40" />
                        <p className="text-sm text-muted-foreground">
                            No accounts yet.{' '}
                            <Link
                                href={accountsRoutes.create.url()}
                                className="font-semibold text-primary hover:underline"
                            >
                                Open your first account
                            </Link>
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                        {accounts.map((acc) => (
                            <Link
                                key={acc.id}
                                href={accountsRoutes.show.url(acc.id)}
                                className="group relative overflow-hidden rounded-xl border bg-card p-5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md"
                            >
                                {/* Card accent line */}
                                <div className="absolute left-0 top-0 h-full w-1 rounded-l-xl bg-primary/70" />

                                <div className="ml-2">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
                                                {ACCOUNT_TYPE_LABEL[acc.type] ?? acc.type}
                                            </p>
                                            <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                                                {acc.account_number}
                                            </p>
                                        </div>
                                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                            acc.status === 'ACTIVE'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : acc.status === 'FROZEN'
                                                  ? 'bg-blue-100 text-blue-700'
                                                  : 'bg-slate-100 text-slate-600'
                                        }`}>
                                            {acc.status}
                                        </span>
                                    </div>

                                    <p className="mt-4 text-2xl font-bold tabular-nums tracking-tight text-foreground">
                                        {formatMoney(acc.available_balance, acc.currency)}
                                    </p>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        Available &nbsp;·&nbsp; Book{' '}
                                        <span className="font-medium text-foreground/70">
                                            {formatMoney(acc.balance, acc.currency)}
                                        </span>
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* ── Recent transfers ── */}
            <div>
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-semibold text-foreground">Recent Transfers</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">Last movements on your accounts</p>
                    </div>
                    <Link
                        href={transfersRoutes.index.url()}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                    >
                        View all <ArrowRight className="h-3 w-3" />
                    </Link>
                </div>

                {recent_transfers.length === 0 ? (
                    <div className="rounded-xl border border-dashed bg-muted/30 py-10 text-center">
                        <ArrowLeftRight className="mx-auto mb-3 h-8 w-8 text-muted-foreground/40" />
                        <p className="text-sm text-muted-foreground">
                            No transfers yet.{' '}
                            <Link
                                href={transfersRoutes.create.url()}
                                className="font-semibold text-primary hover:underline"
                            >
                                Create a transfer
                            </Link>
                        </p>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                        <ul className="divide-y">
                            {recent_transfers.map((t) => (
                                <li key={t.id}>
                                    <Link
                                        href={transfersRoutes.show.url(t.id)}
                                        className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/30"
                                    >
                                        {/* Direction icon */}
                                        <div className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
                                            t.direction === 'sent'
                                                ? 'bg-red-50 text-red-600'
                                                : 'bg-emerald-50 text-emerald-600'
                                        }`}>
                                            {t.direction === 'sent'
                                                ? <ArrowUpRight className="h-4 w-4" />
                                                : <ArrowDownLeft className="h-4 w-4" />
                                            }
                                        </div>

                                        {/* Info */}
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="truncate text-sm font-medium text-foreground">
                                                    {t.counterparty}
                                                </span>
                                                <span className={`shrink-0 inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${STATUS_COLORS[t.status] ?? 'bg-slate-100 text-slate-700'}`}>
                                                    {t.status}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                                                {t.reference_code}
                                                {t.created_at ? ` · ${t.created_at}` : ''}
                                            </p>
                                        </div>

                                        {/* Amount */}
                                        <div className="shrink-0 text-right">
                                            <p className={`text-sm font-bold tabular-nums ${
                                                t.direction === 'sent' ? 'text-red-600' : 'text-emerald-600'
                                            }`}>
                                                {t.direction === 'sent' ? '−' : '+'}
                                                {formatMoney(t.amount, t.currency)}
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-muted-foreground">
                                                {t.type}
                                            </p>
                                        </div>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}
