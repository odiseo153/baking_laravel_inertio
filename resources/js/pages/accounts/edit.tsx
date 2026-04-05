import { Head, Link } from '@inertiajs/react';
import { AccountEditForm   } from '@/components/account-edit-form';
import type { AccountEditItem } from '@/components/account-edit-form';
import routes from '@/routes/accounts';

type Props = {
    item: AccountEditItem;
};

export default function AccountEdit({ item }: Props) {
    return (
        <>
            <Head title="Edit Account" />
            <div className="flex min-w-0 flex-col gap-6 p-6">
                <div className="flex items-center gap-4">
                    <Link href={routes.show(item.id)} className="text-sm text-primary underline-offset-2 hover:underline">
                        ← Back
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight">Edit Account</h1>
                </div>
                <div className="max-w-xl rounded-xl border bg-card p-6 shadow-sm">
                    <AccountEditForm item={item} />
                </div>
            </div>
        </>
    );
}

AccountEdit.layout = {
    breadcrumbs: [{ title: 'Accounts', href: routes.index() }],
};
