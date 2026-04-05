import { router } from '@inertiajs/react';
import { startTransition, useEffect, useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { UserEditItem } from '@/components/user-edit-form';
import { UserEditForm } from '@/components/user-edit-form';
import { fetchJson } from '@/lib/fetch-json';
import routes from '@/routes/users';

type EditPayload = {
    item: UserEditItem;
};

type Props = {
    userId: string | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export function UserEditModal({ userId, open, onOpenChange }: Props) {
    const [payload, setPayload] = useState<EditPayload | null>(null);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);

    useEffect(() => {
        if (!open || !userId) {
            return;
        }

        let cancelled = false;

        startTransition(() => {
            setLoading(true);
            setLoadError(null);
            setPayload(null);
        });

        fetchJson<EditPayload>(routes.edit.url(userId))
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
    }, [open, userId]);

    function handleClose(next: boolean) {
        onOpenChange(next);

        if (!next) {
            setPayload(null);
            setLoadError(null);
        }
    }

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Editar usuario</DialogTitle>
                    <DialogDescription>
                        Datos del usuario y rol. La contraseña solo se cambia si rellenas el campo.
                    </DialogDescription>
                </DialogHeader>

                {loading && <p className="text-sm text-muted-foreground">Cargando…</p>}
                {loadError && <p className="text-sm text-destructive">{loadError}</p>}

                {payload && (
                    <UserEditForm
                        key={payload.item.id}
                        item={payload.item}
                        onCancel={() => handleClose(false)}
                        onSuccess={() => {
                            handleClose(false);
                            router.reload();
                        }}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}
