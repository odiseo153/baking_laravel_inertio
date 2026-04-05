import { Head, usePage } from '@inertiajs/react';
import {
    BankingOverviewSection,
    type BankingOverviewProps,
} from '@/components/dashboard/banking-overview';
import { dashboard } from '@/routes';

type Auth = {
    user?: { name?: string };
};

export default function Dashboard({
    bankingOverview,
}: {
    bankingOverview: BankingOverviewProps;
}) {
    const { auth } = usePage().props as { auth: Auth };
    const firstName = auth?.user?.name?.split(' ')[0] ?? '';

    return (
        <>
            <Head title="Dashboard — NexaBank" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto p-6">
                {/* Page header */}
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">
                        {firstName ? `Welcome back, ${firstName}` : 'Banking Overview'}
                    </h1>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        Here's a summary of your accounts and recent activity.
                    </p>
                </div>

                <BankingOverviewSection bankingOverview={bankingOverview} />
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
