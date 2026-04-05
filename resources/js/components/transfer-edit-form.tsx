import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FeeType, FeeTypeLabel } from '@/enums/FeeType';
import { TransferStatusOptions } from '@/enums/TransferStatus';
import { TransferType, TransferTypeLabel } from '@/enums/TransferType';
import routes from '@/routes/transfers';

const selectClass =
    'border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export type AccountOption = {
    id: string;
    label: string;
    currency: string;
};

export type TransferEditItem = {
    id: string;
    reference_code: string;
    source_account_id: string;
    destination_account_id: string;
    amount: string;
    currency: string;
    type: number;
    status: number;
    failure_reason: string;
    fee: string;
    fee_type: number;
    description: string;
};

type Props = {
    item: TransferEditItem;
    accounts: AccountOption[];
    onSuccess?: () => void;
    onCancel?: () => void;
};

export function TransferEditForm({ item, accounts, onSuccess, onCancel }: Props) {
    const { data, setData, patch, processing, errors } = useForm({
        source_account_id: item.source_account_id,
        destination_account_id: item.destination_account_id,
        amount: item.amount,
        currency: item.currency,
        type: String(item.type),
        status: String(item.status),
        failure_reason: item.failure_reason,
        fee: item.fee,
        fee_type: String(item.fee_type),
        description: item.description,
    });

    const transferErr = (errors as Record<string, string | undefined>).transfer;

    function handleSourceChange(id: string) {
        setData('source_account_id', id);
        const acc = accounts.find((a) => a.id === id);

        if (acc) {
            setData('currency', acc.currency);
        }
    }

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        patch(routes.update.url(item.id), {
            preserveScroll: true,
            onSuccess: () => {
                onSuccess?.();
            },
        });
    }

    const transferTypes = Object.values(TransferType).filter((v): v is TransferType => typeof v === 'number');
    const feeTypes = Object.values(FeeType).filter((v): v is FeeType => typeof v === 'number');

    return (
        <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-1.5">
                <Label htmlFor="tr-reference">Referencia</Label>
                <Input id="tr-reference" value={item.reference_code} readOnly className="bg-muted" />
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="tr-source">Cuenta origen</Label>
                <select
                    id="tr-source"
                    value={data.source_account_id}
                    onChange={(e) => handleSourceChange(e.target.value)}
                    className={selectClass}
                >
                    <option value="">—</option>
                    {accounts.map((a) => (
                        <option key={a.id} value={a.id}>
                            {a.label}
                        </option>
                    ))}
                </select>
                {errors.source_account_id && (
                    <p className="text-xs text-destructive">{errors.source_account_id}</p>
                )}
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="tr-dest">Cuenta destino</Label>
                <select
                    id="tr-dest"
                    value={data.destination_account_id}
                    onChange={(e) => setData('destination_account_id', e.target.value)}
                    className={selectClass}
                >
                    <option value="">—</option>
                    {accounts.map((a) => (
                        <option key={a.id} value={a.id}>
                            {a.label}
                        </option>
                    ))}
                </select>
                {errors.destination_account_id && (
                    <p className="text-xs text-destructive">{errors.destination_account_id}</p>
                )}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                    <Label htmlFor="tr-amount">Monto</Label>
                    <Input
                        id="tr-amount"
                        value={data.amount}
                        onChange={(e) => setData('amount', e.target.value)}
                    />
                    {errors.amount && <p className="text-xs text-destructive">{errors.amount}</p>}
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="tr-currency">Moneda</Label>
                    <Input
                        id="tr-currency"
                        value={data.currency}
                        onChange={(e) => setData('currency', e.target.value)}
                        maxLength={3}
                    />
                    {errors.currency && <p className="text-xs text-destructive">{errors.currency}</p>}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                    <Label htmlFor="tr-type">Tipo</Label>
                    <select
                        id="tr-type"
                        value={data.type}
                        onChange={(e) => setData('type', e.target.value)}
                        className={selectClass}
                    >
                        {transferTypes.map((v) => (
                            <option key={v} value={String(v)}>
                                {TransferTypeLabel[v].label}
                            </option>
                        ))}
                    </select>
                    {errors.type && <p className="text-xs text-destructive">{errors.type}</p>}
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="tr-status">Estado</Label>
                    <select
                        id="tr-status"
                        value={data.status}
                        onChange={(e) => setData('status', e.target.value)}
                        className={selectClass}
                    >
                        {TransferStatusOptions.map((o) => (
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
                    <Label htmlFor="tr-fee">Comisión</Label>
                    <Input id="tr-fee" value={data.fee} onChange={(e) => setData('fee', e.target.value)} />
                    {errors.fee && <p className="text-xs text-destructive">{errors.fee}</p>}
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="tr-fee-type">Tipo de comisión</Label>
                    <select
                        id="tr-fee-type"
                        value={data.fee_type}
                        onChange={(e) => setData('fee_type', e.target.value)}
                        className={selectClass}
                    >
                        {feeTypes.map((v) => (
                            <option key={v} value={String(v)}>
                                {FeeTypeLabel[v].label}
                            </option>
                        ))}
                    </select>
                    {errors.fee_type && <p className="text-xs text-destructive">{errors.fee_type}</p>}
                </div>
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="tr-failure">Motivo de fallo</Label>
                <Input
                    id="tr-failure"
                    value={data.failure_reason}
                    onChange={(e) => setData('failure_reason', e.target.value)}
                />
                {errors.failure_reason && <p className="text-xs text-destructive">{errors.failure_reason}</p>}
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="tr-desc">Descripción</Label>
                <Input
                    id="tr-desc"
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                />
                {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
            </div>

            {transferErr && <p className="text-sm text-destructive">{transferErr}</p>}

            <div className="flex justify-end gap-2 pt-2">
                {onCancel && (
                    <Button type="button" variant="outline" onClick={onCancel}>
                        Cancelar
                    </Button>
                )}
                <Button type="submit" disabled={processing}>
                    {processing ? 'Guardando…' : 'Guardar'}
                </Button>
            </div>
        </form>
    );
}
