import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { KycLevelLabel, KycLevelOptions } from '@/enums/KycLevel';
import { UserRoleLabel, UserRoleOptions } from '@/enums/UserRole';
import { UserStatusLabel, UserStatusOptions } from '@/enums/UserStatus';
import routes from '@/routes/users';

const selectClass =
    'border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export type UserEditItem = {
    id: string;
    name: string;
    username: string;
    email: string;
    role: number;
    status: number;
    kyc_level: number;
};

type Props = {
    item: UserEditItem;
    onSuccess?: () => void;
    onCancel?: () => void;
};

export function UserEditForm({ item, onSuccess, onCancel }: Props) {
    const { data, setData, patch, processing, errors } = useForm({
        name: item.name,
        username: item.username,
        email: item.email,
        password: '',
        role: String(item.role),
        status: String(item.status),
        kyc_level: String(item.kyc_level),
    });

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        patch(routes.update.url(item.id), {
            preserveScroll: true,
            onSuccess: () => {
                onSuccess?.();
            },
        });
    }

    return (
        <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-1.5">
                <Label htmlFor="user-name">Nombre</Label>
                <Input id="user-name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="user-username">Usuario</Label>
                <Input
                    id="user-username"
                    value={data.username}
                    onChange={(e) => setData('username', e.target.value)}
                />
                {errors.username && <p className="text-xs text-destructive">{errors.username}</p>}
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="user-email">Email</Label>
                <Input
                    id="user-email"
                    type="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                />
                {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="user-password">
                    Nueva contraseña <span className="text-muted-foreground">(opcional)</span>
                </Label>
                <Input
                    id="user-password"
                    type="password"
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                />
                {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="grid gap-1.5">
                    <Label htmlFor="user-role">Rol</Label>
                    <select
                        id="user-role"
                        value={data.role}
                        onChange={(e) => setData('role', e.target.value)}
                        className={selectClass}
                    >
                        {UserRoleOptions.map((o) => (
                            <option key={o.value} value={String(o.value)}>
                                {UserRoleLabel[o.value].label}
                            </option>
                        ))}
                    </select>
                    {errors.role && <p className="text-xs text-destructive">{errors.role}</p>}
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="user-status">Estado</Label>
                    <select
                        id="user-status"
                        value={data.status}
                        onChange={(e) => setData('status', e.target.value)}
                        className={selectClass}
                    >
                        {UserStatusOptions.map((o) => (
                            <option key={o.value} value={String(o.value)}>
                                {UserStatusLabel[o.value].label}
                            </option>
                        ))}
                    </select>
                    {errors.status && <p className="text-xs text-destructive">{errors.status}</p>}
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="user-kyc">KYC</Label>
                    <select
                        id="user-kyc"
                        value={data.kyc_level}
                        onChange={(e) => setData('kyc_level', e.target.value)}
                        className={selectClass}
                    >
                        {KycLevelOptions.map((o) => (
                            <option key={o.value} value={String(o.value)}>
                                {KycLevelLabel[o.value].label}
                            </option>
                        ))}
                    </select>
                    {errors.kyc_level && <p className="text-xs text-destructive">{errors.kyc_level}</p>}
                </div>
            </div>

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
