import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDeleteDialog from '@/components/confirm-delete-dialog';
import { ResourceActionsMenu } from '@/components/resource-actions-menu';
import { ScrollableTableShell } from '@/components/scrollable-table-shell';
import accountRoutes from '@/routes/accounts';
import routes from '@/routes/users';

type User = {
    id: string;
    name: string;
    username: string;
    email: string;
    role: string;
    status: string;
    kyc_level: string;
    created_at: string;
    updated_at?: string;
};

type AccountSummary = {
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

export default function UserShow({ item, accounts }: { item: User; accounts: AccountSummary[] }) {
    const [deleteOpen, setDeleteOpen] = useState(false);

    function confirmDelete() {
        setDeleteOpen(false);
        router.delete(routes.destroy(item.id), {
            onSuccess: () => router.visit(routes.index()),
        });
    }

    const fields: Array<{ label: string; value: string | undefined }> = [
        { label: 'ID', value: item.id },
        { label: 'Name', value: item.name },
        { label: 'Username', value: item.username },
        { label: 'Email', value: item.email },
        { label: 'Role', value: item.role },
        { label: 'Status', value: item.status },
        { label: 'KYC Level', value: item.kyc_level },
        { label: 'Created', value: item.created_at ? new Date(item.created_at).toLocaleString() : undefined },
        { label: 'Updated', value: item.updated_at ? new Date(item.updated_at).toLocaleString() : undefined },
    ];

    return (
        <>
            <Head title={`User — ${item.name}`} />
            <ConfirmDeleteDialog
                open={deleteOpen}
                onOpenChange={setDeleteOpen}
                title="Delete this user?"
                description="The user will be removed permanently. This action cannot be undone."
                confirmLabel="Delete user"
                onConfirm={confirmDelete}
            />

            <div className="flex flex-col gap-6 p-6">
                {/* Toolbar */}
                <div className="flex items-center justify-between">
                    <Link href={routes.index()} className="text-sm text-primary underline-offset-2 hover:underline">
                        ← Back to list
                    </Link>
                    <ResourceActionsMenu
                        editHref={routes.edit(item.id)}
                        onDelete={() => setDeleteOpen(true)}
                    />
                </div>

                {/* Card */}
                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="border-b px-6 py-4">
                        <h1 className="text-lg font-semibold">{item.name}</h1>
                        <p className="text-sm text-muted-foreground">{item.email}</p>
                    </div>
                    <dl className="divide-y">
                        {fields.map(({ label, value }) => (
                            <div key={label} className="flex items-baseline px-6 py-3">
                                <dt className="w-40 shrink-0 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    {label}
                                </dt>
                                <dd className="text-sm">
                                    {value ?? <span className="text-muted-foreground/60">—</span>}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>

                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="border-b px-6 py-4">
                        <h2 className="text-lg font-semibold">Accounts</h2>
                        <p className="text-sm text-muted-foreground">
                            {accounts.length === 0
                                ? 'This user has no accounts yet.'
                                : `${accounts.length} account${accounts.length === 1 ? '' : 's'}`}
                        </p>
                    </div>
                    {accounts.length > 0 && (
                        <ScrollableTableShell>
                            <table className="w-full min-w-max text-sm">
                                <thead>
                                    <tr className="border-b bg-muted/40">
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                            Number
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                            Type
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                            Status
                                        </th>
                                        <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                            Balance
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                            Currency
                                        </th>
                                        <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {accounts.map((acc) => (
                                        <tr key={acc.id} className="transition-colors hover:bg-muted/30">
                                            <td className="px-4 py-3 font-mono text-xs">{acc.account_number}</td>
                                            <td className="px-4 py-3">{acc.type}</td>
                                            <td className="px-4 py-3">{acc.status}</td>
                                            <td className="px-4 py-3 text-right tabular-nums">{String(acc.balance)}</td>
                                            <td className="px-4 py-3">{acc.currency}</td>
                                            <td className="px-4 py-3 text-right">
                                                <Link
                                                    href={accountRoutes.show(acc.id)}
                                                    className="text-sm font-medium text-primary underline-offset-2 hover:underline"
                                                >
                                                    View
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </ScrollableTableShell>
                    )}
                </div>
            </div>
        </>
    );
}

UserShow.layout = {
    breadcrumbs: [
        { title: 'Users', href: routes.index() },
        { title: 'Detail' },
    ],
};
