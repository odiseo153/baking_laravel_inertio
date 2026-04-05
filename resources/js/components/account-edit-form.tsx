import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AccountStatusOptions } from '@/enums/AccountStatus';
import { AccountTypeOptions } from '@/enums/AccountType';
import routes from '@/routes/accounts';

const selectClass =
    'border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export type AccountEditItem = {
    id: string;
    account_number: string;
    type: number;
    status: number;
    balance: string;
    frozen_balance: string;
    daily_transfer_limit: string;
    monthly_transfer_limit: string;
    currency: string;
    version: string;
};

type Props = {
    item: AccountEditItem;
    onSuccess?: () => void;
    onCancel?: () => void;
    submitLabel?: string;
};

export function AccountEditForm({ item, onSuccess, onCancel, submitLabel = 'Guardar' }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        account_number: item.account_number,
        type: String(item.type),
        status: String(item.status),
        balance: item.balance,
        frozen_balance: item.frozen_balance,
        daily_transfer_limit: item.daily_transfer_limit,
        monthly_transfer_limit: item.monthly_transfer_limit,
        currency: item.currency,
        version: item.version,
    });

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        put(routes.update.url(item.id), {
            preserveScroll: true,
            onSuccess: () => {
                onSuccess?.();
            },
        });
    }

    return (
        <form onSubmit={handleSubmit} className="grid gap-4">

            <div className="grid gap-1.5">
                <Label htmlFor="account-account_number">Número de cuenta</Label>
                <Input
                    id="account-account_number"
                    value={data.account_number}
                    onChange={(e) => setData('account_number', e.target.value)}
                />
                {errors.account_number && <p className="text-xs text-destructive">{errors.account_number}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                    <Label htmlFor="account-type">Tipo</Label>
                    <select
                        id="account-type"
                        value={data.type}
                        onChange={(e) => setData('type', e.target.value)}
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

            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                    <Label htmlFor="account-balance">Saldo</Label>
                    <Input
                        id="account-balance"
                        value={data.balance}
                        onChange={(e) => setData('balance', e.target.value)}
                    />
                    {errors.balance && <p className="text-xs text-destructive">{errors.balance}</p>}
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="account-frozen_balance">Saldo congelado</Label>
                    <Input
                        id="account-frozen_balance"
                        value={data.frozen_balance}
                        onChange={(e) => setData('frozen_balance', e.target.value)}
                    />
                    {errors.frozen_balance && <p className="text-xs text-destructive">{errors.frozen_balance}</p>}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                    <Label htmlFor="account-daily_transfer_limit">Límite diario</Label>
                    <Input
                        id="account-daily_transfer_limit"
                        value={data.daily_transfer_limit}
                        onChange={(e) => setData('daily_transfer_limit', e.target.value)}
                    />
                    {errors.daily_transfer_limit && (
                        <p className="text-xs text-destructive">{errors.daily_transfer_limit}</p>
                    )}
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="account-monthly_transfer_limit">Límite mensual</Label>
                    <Input
                        id="account-monthly_transfer_limit"
                        value={data.monthly_transfer_limit}
                        onChange={(e) => setData('monthly_transfer_limit', e.target.value)}
                    />
                    {errors.monthly_transfer_limit && (
                        <p className="text-xs text-destructive">{errors.monthly_transfer_limit}</p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                    <Label htmlFor="account-currency">Moneda</Label>
                    <Input
                        id="account-currency"
                        value={data.currency}
                        onChange={(e) => setData('currency', e.target.value)}
                        maxLength={3}
                    />
                    {errors.currency && <p className="text-xs text-destructive">{errors.currency}</p>}
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="account-version">Versión (optimistic lock)</Label>
                    <Input
                        id="account-version"
                        value={data.version}
                        onChange={(e) => setData('version', e.target.value)}
                    />
                    {errors.version && <p className="text-xs text-destructive">{errors.version}</p>}
                </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
                {onCancel && (
                    <Button type="button" variant="outline" onClick={onCancel}>
                        Cancelar
                    </Button>
                )}
                <Button type="submit" disabled={processing}>
                    {processing ? 'Guardando…' : submitLabel}
                </Button>
            </div>
        </form>
    );
}
