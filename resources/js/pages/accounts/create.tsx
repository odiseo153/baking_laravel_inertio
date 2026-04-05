import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AccountStatusOptions } from '@/enums/AccountStatus';
import { AccountType, AccountTypeOptions } from '@/enums/AccountType';
import { UserRole } from '@/enums/UserRole';
import routes from '@/routes/accounts';
import type { Auth } from '@/types/auth';

const selectClass =
    'border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

/** Alineado con `App\Enums\AccountType::dailyLimit()` / `monthlyLimit()` */
const TYPE_LIMITS: Record<AccountType, { daily: string; monthly: string }> = {
    [AccountType.CHECKING]: { daily: '8000.00', monthly: '50000.00' },
    [AccountType.SAVINGS]: { daily: '6000.00', monthly: '20000.00' },
    [AccountType.BUSINESS]: { daily: '80000.00', monthly: '500000.00' },
};

function generateAccountNumber(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let suffix = '';

    for (let i = 0; i < 10; i++) {
        suffix += chars[Math.floor(Math.random() * chars.length)];
    }

    return `ACC-${suffix}`;
}

type UserOption = {
    id: string;
    name: string;
};

type FormData = {
    name: string;
    user_id: string;
    account_number: string;
    type: string;
    status: string;
    balance: string;
    frozen_balance: string;
    daily_transfer_limit: string;
    monthly_transfer_limit: string;
    currency: string;
    version: string;
};

type Props = {
    users: UserOption[];
};

export default function AccountCreate({ users }: Props) {
    const initialType = AccountType.CHECKING;
    const limits = TYPE_LIMITS[initialType];
    const { auth } = usePage().props as { auth: { user?: unknown } };
    const user = auth?.user as Auth['user'];
    const isAdmin = user?.role === UserRole.ROLE_ADMIN;

    const { data, setData, post, processing, errors, transform } = useForm<FormData>({
        name: '',
        user_id: users[0]?.id ?? '',
        account_number: '',
        type: String(initialType),
        status: '1',
        balance: '0.00',
        frozen_balance: '0.00',
        daily_transfer_limit: limits.daily,
        monthly_transfer_limit: limits.monthly,
        currency: 'USD',
        version: '0',
    });

    function onTypeChange(value: string) {
        const t = Number(value) as AccountType;
        const next = TYPE_LIMITS[t];

        if (!next) {
            return;
        }

        setData('type', value);
        setData('daily_transfer_limit', next.daily);
        setData('monthly_transfer_limit', next.monthly);
    }

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        transform((d) => ({
            ...d,
            account_number: d.account_number.trim() || generateAccountNumber(),
        }));
        post(routes.store.url());
    }

    return (
        <>
            <Head title="Nueva cuenta" />
            <div className="flex min-w-0 flex-col gap-6 p-6">
                <div className="flex items-center gap-4">
                    <Link href={routes.index()} className="text-sm text-primary underline-offset-2 hover:underline">
                        ← Volver
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight">Nueva cuenta</h1>
                </div>

                <form onSubmit={handleSubmit} className="max-w-xl space-y-4 rounded-xl border bg-card p-6 shadow-sm">
                    <div className="grid gap-1.5">
                        <Label htmlFor="account-user">Titular</Label>
                        <select
                            id="account-user"
                            value={data.user_id}
                            onChange={(e) => setData('user_id', e.target.value)}
                            className={selectClass}
                            required
                        >
                            <option value="" disabled>
                                Selecciona un usuario
                            </option>
                            {users.map((u) => (
                                <option key={u.id} value={u.id}>
                                    {u.name}
                                </option>
                            ))}
                        </select>
                        {errors.user_id && <p className="text-xs text-destructive">{errors.user_id}</p>}
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="account-name">Nombre de la cuenta (opcional)</Label>
                        <Input
                            id="account-name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Ej. Cuenta principal"
                        />
                        {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="account-number">Número de cuenta (opcional)</Label>
                        <p className="text-xs text-muted-foreground">
                            Si lo dejas vacío se generará un código único estilo ACC-XXXXXXXXXX.
                        </p>
                        <Input
                            id="account-number"
                            value={data.account_number}
                            onChange={(e) => setData('account_number', e.target.value)}
                            placeholder="ACC-…"
                            maxLength={20}
                        />
                        {errors.account_number && <p className="text-xs text-destructive">{errors.account_number}</p>}
                    </div>


                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="account-type">Tipo</Label>
                            <select
                                id="account-type"
                                value={data.type}
                                onChange={(e) => onTypeChange(e.target.value)}
                                className={selectClass}
                            >
                                {AccountTypeOptions.map((o) => (
                                    <option key={o.value} value={String(o.value)}>
                                        {o.label}
                                    </option>
                                ))}
                            </select>
                            {errors.type && <p className="text-xs text-destructive">{errors.type}</p>}
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="account-status">Estado</Label>
                            <select
                                id="account-status"
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                className={selectClass}
                            >
                                {AccountStatusOptions.map((o) => (
                                    <option key={o.value} value={String(o.value)}>
                                        {o.label}
                                    </option>
                                ))}
                            </select>
                            {errors.status && <p className="text-xs text-destructive">{errors.status}</p>}
                        </div>
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="account-balance">Saldo inicial</Label>
                        <Input
                            id="account-balance"
                            value={data.balance}
                            onChange={(e) => setData('balance', e.target.value)}
                            inputMode="decimal"
                        />
                        {errors.balance && <p className="text-xs text-destructive">{errors.balance}</p>}
                    </div>

                    {isAdmin && (
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-1.5">
                                <Label htmlFor="account-daily">Límite diario</Label>
                                <Input
                                    id="account-daily"
                                    value={data.daily_transfer_limit}
                                    onChange={(e) => setData('daily_transfer_limit', e.target.value)}
                                    inputMode="decimal"
                                />
                                {errors.daily_transfer_limit && (
                                    <p className="text-xs text-destructive">{errors.daily_transfer_limit}</p>
                                )}
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="account-monthly">Límite mensual</Label>
                                <Input
                                    id="account-monthly"
                                    value={data.monthly_transfer_limit}
                                    onChange={(e) => setData('monthly_transfer_limit', e.target.value)}
                                    inputMode="decimal"
                                />
                                {errors.monthly_transfer_limit && (
                                    <p className="text-xs text-destructive">{errors.monthly_transfer_limit}</p>
                                )}
                            </div>
                        </div>
                    )}



                    <div className="grid gap-1.5">
                        <Label htmlFor="account-currency">Moneda (ISO 4217)</Label>
                        <Input
                            id="account-currency"
                            value={data.currency}
                            onChange={(e) => setData('currency', e.target.value.toUpperCase())}
                            maxLength={3}
                        />
                        {errors.currency && <p className="text-xs text-destructive">{errors.currency}</p>}
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <Button type="button" variant="outline" asChild>
                            <Link href={routes.index()}>Cancelar</Link>
                        </Button>
                        <Button type="submit" disabled={processing || users.length === 0}>
                            {processing ? 'Guardando…' : 'Crear cuenta'}
                        </Button>
                    </div>

                    {users.length === 0 && (
                        <p className="text-sm text-destructive">No hay usuarios en el sistema; no se puede crear una cuenta.</p>
                    )}
                </form>
            </div>
        </>
    );
}

AccountCreate.layout = {
    breadcrumbs: [
        { title: 'Accounts', href: routes.index() },
        { title: 'Create', href: routes.create() },
    ],
};
