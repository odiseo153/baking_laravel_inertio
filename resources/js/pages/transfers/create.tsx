import { Head, Link, useForm } from '@inertiajs/react';
import { useMemo } from 'react';
import ApiErrorDialog from '@/components/api-error-dialog';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FeeType, FeeTypeLabel, TransferType, TransferTypeLabel, calculateFee } from '@/enums';
import routes from '@/routes/transfers';

type AccountOption = {
    id: string;
    label: string;
    currency: string;
    is_my_account: boolean;
};

type TransferFormData = {
    source_account_id: string;
    destination_account_id: string;
    amount: string;
    currency: string;
    type: string;
    fee_type: string;
    description: string;
    scheduled_at: string;
};

export default function TransferCreate({ accounts }: { accounts: AccountOption[] }) {
    const firstCurrency = accounts[0]?.currency ?? 'USD';

    const { data, setData, post, processing, errors, clearErrors } = useForm<TransferFormData>({
        source_account_id: '',
        destination_account_id: '',
        amount: '',
        currency: firstCurrency,
        type: String(TransferType.INTERNAL),
        fee_type: String(FeeType.FLAT),
        description: '',
        scheduled_at: '',
    });

    const estimatedFee = useMemo(() => {
        const amount = Number.parseFloat(data.amount);

        if (Number.isNaN(amount) || amount <= 0) {
            return null;
        }

        const type = Number.parseInt(data.type, 10) as TransferType;

        if (Number.isNaN(type)) {
            return null;
        }

        return calculateFee(type, amount);
    }, [data.amount, data.type]);

    const transferError = (errors as Record<string, string | undefined>).transfer;

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post(routes.store.url());
    }

    function handleSourceChange(id: string) {
        setData('source_account_id', id);

        const acc = accounts.find((a) => a.id === id);

        if (acc) {
            setData('currency', acc.currency);
        }
    }

    const sameAccount =
        data.source_account_id !== ''
        && data.destination_account_id !== ''
        && data.source_account_id === data.destination_account_id;

        const isNotSameCurrency =
        data.source_account_id !== ''
        && data.destination_account_id !== ''
        && data.currency !== accounts.find((a) => a.id === data.destination_account_id)?.currency;

    return (
        <>
            <Head title="New Transfer" />
            <ApiErrorDialog
                open={Boolean(transferError)}
                onOpenChange={(open) => {
                    if (!open) {
                        clearErrors('transfer' as never);
                    }
                }}
                message={transferError ?? ''}
            />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center gap-4">
                    <Link href={routes.index()} className="text-sm text-primary underline-offset-2 hover:underline">
                        ← Back
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight">New Transfer</h1>
                </div>
                <form onSubmit={handleSubmit} className="max-w-lg space-y-5 rounded-xl border bg-card p-6 shadow-sm">
                    {accounts.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No hay cuentas disponibles. Crea al menos dos cuentas antes de registrar una transferencia.
                        </p>
                    ) : (
                        <>
                            <div className="grid gap-1.5">
                                <Label htmlFor="source_account_id">Cuenta origen</Label>
                                <select
                                    id="source_account_id"
                                    value={data.source_account_id}
                                    onChange={(e) => handleSourceChange(e.target.value)}
                                    className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    required
                                >
                                    <option value="">Selecciona cuenta…</option>
                                    {accounts.filter((a) => a.is_my_account).map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.label}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.source_account_id} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="destination_account_id">Cuenta destino</Label>
                                <select
                                    id="destination_account_id"
                                    value={data.destination_account_id}
                                    onChange={(e) => setData('destination_account_id', e.target.value)}
                                    className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    required
                                >
                                    <option value="">Selecciona cuenta…</option>
                                    {accounts.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.label}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.destination_account_id} />
                                {sameAccount && (
                                    <p className="text-xs text-destructive">Origen y destino deben ser cuentas distintas.</p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="amount">Monto</Label>
                                    <Input
                                        id="amount"
                                        type="text"
                                        inputMode="decimal"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        placeholder="0.00"
                                        required
                                    />
                                    <InputError message={errors.amount} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="currency">Moneda (ISO 4217)</Label>
                                    <Input
                                        id="currency"
                                        value={data.currency}
                                        onChange={(e) => setData('currency', e.target.value.toUpperCase())}
                                        placeholder="USD"
                                        maxLength={3}
                                        required
                                    />
                                    <InputError message={errors.currency} />
                                </div>
                                <InputError message={errors.currency} />
                                {isNotSameCurrency && (
                                    <p className="text-xs text-destructive">La moneda de la cuenta origen y destino deben ser la misma.</p>
                                )}
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="type">Tipo de transferencia</Label>
                                <select
                                    id="type"
                                    value={data.type}
                                    onChange={(e) => setData('type', e.target.value)}
                                    className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    required
                                >
                                    {Object.values(TransferType)
                                        .filter((v): v is TransferType => typeof v === 'number')
                                        .map((v) => (
                                            <option key={v} value={String(v)}>
                                                {TransferTypeLabel[v].label}
                                            </option>
                                        ))}
                                </select>
                                <InputError message={errors.type} />
                                {estimatedFee !== null && (
                                    <p className="text-xs text-muted-foreground">
                                        Comisión estimada: <span className="font-medium tabular-nums">{estimatedFee.toFixed(2)}</span>{' '}
                                        {data.currency}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="fee_type">Tipo de comisión</Label>
                                <select
                                    id="fee_type"
                                    value={data.fee_type}
                                    onChange={(e) => setData('fee_type', e.target.value)}
                                    className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                >
                                    {Object.values(FeeType)
                                        .filter((v): v is FeeType => typeof v === 'number')
                                        .map((v) => (
                                            <option key={v} value={String(v)}>
                                                {FeeTypeLabel[v].label}
                                            </option>
                                        ))}
                                </select>
                                <InputError message={errors.fee_type} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="description">Descripción (opcional)</Label>
                                <textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    rows={3}
                                    className="border-input bg-background placeholder:text-muted-foreground flex min-h-[72px] w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    placeholder="Nota u observación"
                                />
                                <InputError message={errors.description} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="scheduled_at">Programar para (opcional)</Label>
                                <Input
                                    id="scheduled_at"
                                    type="datetime-local"
                                    value={data.scheduled_at}
                                    onChange={(e) => setData('scheduled_at', e.target.value)}
                                />
                                <InputError message={errors.scheduled_at} />
                            </div>
                        </>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                        <Link
                            href={routes.index()}
                            className="inline-flex h-9 items-center rounded-md border bg-background px-4 text-sm shadow-sm hover:bg-muted"
                        >
                            Cancel
                        </Link>
                        <Button disabled={processing || accounts.length < 2 || sameAccount || isNotSameCurrency} type="submit">
                            {processing ? 'Saving…' : 'Create'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

TransferCreate.layout = {
    breadcrumbs: [
        { title: 'Transfers', href: routes.index() },
        { title: 'Create', href: routes.create() },
    ],
};
