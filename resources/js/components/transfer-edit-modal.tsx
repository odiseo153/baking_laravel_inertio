import { router } from '@inertiajs/react';
import { startTransition, useEffect, useState } from 'react';
import type { AccountOption, TransferEditItem } from '@/components/transfer-edit-form';
import { TransferEditForm } from '@/components/transfer-edit-form';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { fetchJson } from '@/lib/fetch-json';
import routes from '@/routes/transfers';

type EditPayload = {
    item: TransferEditItem;
    accounts: AccountOption[];
};

type Props = {
    transferId: string | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export function TransferEditModal({ transferId, open, onOpenChange }: Props) {
    const [payload, setPayload] = useState<EditPayload | null>(null);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);

    useEffect(() => {
        if (!open || !transferId) {
            return;
        }

        let cancelled = false;

        startTransition(() => {
            setLoading(true);
            setLoadError(null);
            setPayload(null);
        });

        fetchJson<EditPayload>(routes.edit.url(transferId))
            .then((data) => {
                if (!cancelled) {
                    setPayload(data);
                }
            })
            .catch((err: Error) => {
                if (!cancelled) {
                    setLoadError(err.message);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [open, transferId]);

    function handleClose(next: boolean) {
        onOpenChange(next);

        if (!next) {
            setPayload(null);
            setLoadError(null);
        }
    }

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Editar transferencia</DialogTitle>
                    <DialogDescription>
                        Ajusta cuentas origen/destino, monto, tipo y estado.
                    </DialogDescription>
                </DialogHeader>

                {loading && <p className="text-sm text-muted-foreground">Cargando…</p>}
                {loadError && <p className="text-sm text-destructive">{loadError}</p>}

                {payload && (
                    <TransferEditForm
                        key={payload.item.id}
                        item={payload.item}
                        accounts={payload.accounts}
                        onCancel={() => handleClose(false)}
                        onSuccess={() => {
                            handleClose(false);
                            router.reload({ only: ['items'] });
                        }}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}
