import { router } from '@inertiajs/react';
import { startTransition, useEffect, useState } from 'react';
import type { AccountEditItem, UserOption } from '@/components/account-edit-form';
import { AccountEditForm } from '@/components/account-edit-form';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { fetchJson } from '@/lib/fetch-json';
import routes from '@/routes/accounts';

type EditPayload = {
    item: AccountEditItem;
    users: UserOption[];
};

type Props = {
    accountId: string | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export function AccountEditModal({ accountId, open, onOpenChange }: Props) {
    const [payload, setPayload] = useState<EditPayload | null>(null);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);

    useEffect(() => {
        if (!open || !accountId) {
            return;
        }

        let cancelled = false;

        startTransition(() => {
            setLoading(true);
            setLoadError(null);
            setPayload(null);
        });

        fetchJson<EditPayload>(routes.edit.url(accountId))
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
    }, [open, accountId]);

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
                    <DialogTitle>Editar cuenta</DialogTitle>
                    <DialogDescription>
                        Cambia el propietario, tipo, límites y demás datos de la cuenta.
                    </DialogDescription>
                </DialogHeader>

                {loading && <p className="text-sm text-muted-foreground">Cargando…</p>}
                {loadError && <p className="text-sm text-destructive">{loadError}</p>}

                {payload && (
                    <AccountEditForm
                        key={payload.item.id}
                        item={payload.item}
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
