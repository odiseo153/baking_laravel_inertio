import { Head, Link } from '@inertiajs/react';
import { UserEditForm  } from '@/components/user-edit-form';
import type {UserEditItem} from '@/components/user-edit-form';
import routes from '@/routes/users';

type Props = {
    item: UserEditItem;
};

export default function UserEdit({ item }: Props) {
    return (
        <>
            <Head title={`Edit ${item.name}`} />

            <div className="flex min-w-0 flex-col gap-6 p-6">
                <div className="flex items-center gap-4">
                    <Link href={routes.show(item.id)} className="text-sm text-primary underline-offset-2 hover:underline">
                        ← Back
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight">Edit User</h1>
                </div>

                <div className="max-w-lg rounded-xl border bg-card p-6 shadow-sm">
                    <UserEditForm item={item} />
                </div>
            </div>
        </>
    );
}

UserEdit.layout = {
    breadcrumbs: [
        { title: 'Users', href: routes.index() },
        { title: 'Edit' },
    ],
};
