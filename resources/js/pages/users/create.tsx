import { Head, Link, useForm } from '@inertiajs/react';
import routes from '@/routes/users';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type UserFormData = {
    name: string;
    username: string;
    email: string;
    password: string;
    role: string;
    status: string;
    kyc_level: string;
};

export default function UserCreate() {
    const { data, setData, post, processing, errors } = useForm<UserFormData>({
        name: '',
        username: '',
        email: '',
        password: '',
        role: 'user',
        status: 'active',
        kyc_level: 'basic',
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post(routes.store.url());
    }

    return (
        <>
            <Head title="New User" />

            <div className="flex flex-col gap-6 p-6">
                {/* Toolbar */}
                <div className="flex items-center gap-4">
                    <Link href={routes.index()} className="text-sm text-primary underline-offset-2 hover:underline">
                        ← Back to list
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight">New User</h1>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="max-w-lg space-y-5 rounded-xl border bg-card p-6 shadow-sm">
                    <div className="grid gap-1.5">
                        <Label htmlFor="name">Name</Label>
                        <Input
                            id="name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Full name"
                        />
                        {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="username">Username</Label>
                        <Input
                            id="username"
                            value={data.username}
                            onChange={(e) => setData('username', e.target.value)}
                            placeholder="username"
                        />
                        {errors.username && <p className="text-xs text-destructive">{errors.username}</p>}
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="user@example.com"
                        />
                        {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="••••••••"
                        />
                        {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="role">Role</Label>
                            <select
                                id="role"
                                value={data.role}
                                onChange={(e) => setData('role', e.target.value)}
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            >
                                <option value="admin">admin</option>
                                <option value="user">user</option>
                            </select>
                            {errors.role && <p className="text-xs text-destructive">{errors.role}</p>}
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="status">Status</Label>
                            <select
                                id="status"
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            >
                                <option value="active">active</option>
                                <option value="inactive">inactive</option>
                                <option value="suspended">suspended</option>
                            </select>
                            {errors.status && <p className="text-xs text-destructive">{errors.status}</p>}
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="kyc_level">KYC</Label>
                            <select
                                id="kyc_level"
                                value={data.kyc_level}
                                onChange={(e) => setData('kyc_level', e.target.value)}
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            >
                                <option value="basic">basic</option>
                                <option value="standard">standard</option>
                                <option value="advanced">advanced</option>
                            </select>
                            {errors.kyc_level && <p className="text-xs text-destructive">{errors.kyc_level}</p>}
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                        <Link
                            href={routes.index()}
                            className="inline-flex h-9 items-center rounded-md border bg-background px-4 text-sm shadow-sm hover:bg-muted"
                        >
                            Cancel
                        </Link>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Saving…' : 'Create user'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

UserCreate.layout = {
    breadcrumbs: [
        { title: 'Users', href: routes.index() },
        { title: 'Create', href: routes.create() },
    ],
};
