import { Head, Link } from '@inertiajs/react';
import { TransferEditForm   } from '@/components/transfer-edit-form';
import type {AccountOption, TransferEditItem} from '@/components/transfer-edit-form';
import routes from '@/routes/transfers';

type Props = {
    item: TransferEditItem;
    accounts: AccountOption[];
};

export default function TransferEdit({ item, accounts }: Props) {
    return (
        <>
            <Head title="Edit Transfer" />
            <div className="flex min-w-0 flex-col gap-6 p-6">
                <div className="flex items-center gap-4">
                    <Link href={routes.show(item.id)} className="text-sm text-primary underline-offset-2 hover:underline">
                        ← Back
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight">Edit Transfer</h1>
                </div>
                <div className="max-w-xl rounded-xl border bg-card p-6 shadow-sm">
                    <TransferEditForm item={item} accounts={accounts} />
                </div>
            </div>
        </>
    );
}

TransferEdit.layout = {
    breadcrumbs: [{ title: 'Transfers', href: routes.index() }],
};
