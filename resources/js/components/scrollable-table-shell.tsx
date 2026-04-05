import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    children: ReactNode;
    className?: string;
};

/**
 * Envuelve una tabla para permitir scroll horizontal en viewports estrechos
 * sin recortar columnas (`overflow-hidden` solo en la tarjeta, scroll en el interior).
 */
export function ScrollableTableShell({ children, className }: Props) {
    return (
        <div className={cn('w-full min-w-0 max-w-full overflow-hidden rounded-xl border bg-card shadow-sm', className)}>
            <div className="overflow-x-auto overscroll-x-contain">
                {children}
            </div>
        </div>
    );
}
