import type { InertiaLinkProps } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { MoreHorizontal } from 'lucide-react';
import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export type Href = NonNullable<InertiaLinkProps['href']>;

export type ResourceActionsMenuLabels = {
    trigger?: string;
    view?: string;
    edit?: string;
    delete?: string;
};

/** Dónde insertar cada ítem extra respecto a View / Edit / Delete */
export type ResourceMenuExtraPlacement =
    | 'start'
    | 'after-view'
    | 'after-edit'
    | 'before-delete'
    | 'end';

export type ResourceMenuExtraItem =
    | {
        id: string;
        type: 'link';
        href: Href;
        label: ReactNode;
        icon?: ReactNode;
        show?: boolean;
        placement?: ResourceMenuExtraPlacement;
    }
    | {
        id: string;
        type: 'button';
        label: ReactNode;
        onSelect: () => void;
        variant?: 'default' | 'destructive';
        icon?: ReactNode;
        show?: boolean;
        placement?: ResourceMenuExtraPlacement;
        /** Si es false, no cierra el menú al pulsar (Radix) */
        closeOnSelect?: boolean;
    }
    | {
        id: string;
        type: 'separator';
        show?: boolean;
        placement?: ResourceMenuExtraPlacement;
    }
    | {
        id: string;
        type: 'custom';
        placement?: ResourceMenuExtraPlacement;
        /** Contenido libre (p. ej. más DropdownMenuItem de tu app) */
        content: ReactNode;
        show?: boolean;
        };

const PLACEMENT_ORDER: Record<ResourceMenuExtraPlacement, number> = {
    start: 0,
    'after-view': 1,
    'after-edit': 2,
    'before-delete': 3,
    end: 4,
};

function defaultPlacement(
    p: ResourceMenuExtraPlacement | undefined,
): ResourceMenuExtraPlacement {
    return p ?? 'after-edit';
}

function sortExtraItems(items: ResourceMenuExtraItem[]): ResourceMenuExtraItem[] {
    return [...items]
        .map((item, index) => ({ item, index }))
        .sort((a, b) => {
            const pa = PLACEMENT_ORDER[defaultPlacement(a.item.placement)];
            const pb = PLACEMENT_ORDER[defaultPlacement(b.item.placement)];

            if (pa !== pb) {
                return pa - pb;
            }

            return a.index - b.index;
        })
        .map(({ item }) => item);
}

function renderExtraItem(item: ResourceMenuExtraItem) {
    const placement = defaultPlacement(item.placement);

    if (item.type === 'separator') {
        return <DropdownMenuSeparator key={`${item.id}-${placement}`} />;
    }

    if (item.type === 'custom') {
        return (
            <Fragment key={`${item.id}-${placement}`}>{item.content}</Fragment>
        );
    }

    if (item.type === 'link') {
        return (
            <DropdownMenuItem key={`${item.id}-${placement}`} asChild disabled={!item.show}>
                <Link href={item.href} className="flex cursor-pointer items-center gap-2">
                    {item.icon}
                    {item.label}
                </Link>
            </DropdownMenuItem>
        );
    }

    return (
        <DropdownMenuItem
            key={`${item.id}-${placement}`}
            variant={item.variant}
            disabled={!item.show}
            onSelect={(e) => {
                if (item.closeOnSelect === false) {
                    e.preventDefault();
                }

                item.onSelect();
            }}
            className="flex cursor-pointer items-center gap-2"
        >
            {item.icon}
            {item.label}
        </DropdownMenuItem>
    );
}

function extrasForPlacement(
    items: ResourceMenuExtraItem[],
    placement: ResourceMenuExtraPlacement,
) {
    return sortExtraItems(items).filter(
        (i) => defaultPlacement(i.placement) === placement,
    );
}

export type ResourceActionsMenuProps = {
    onDelete?: () => void;
    labels?: ResourceActionsMenuLabels;
    /** Ítems adicionales (enlaces, botones, separadores o JSX libre) */
    extraItems?: ResourceMenuExtraItem[];
    /** Navegación Inertia; si también pasas `onView`, gana el callback */
    showHref?: Href;
    /** Acción sin navegar (modal, router.visit manual, etc.) */
    onView?: () => void;
    /** Navegación a editar; si también pasas `onEdit`, gana el callback */
    editHref?: Href;
    /** Editar sin usar `<Link>` (modal, lógica custom, etc.) */
    onEdit?: () => void;
};

/**
 * Menú de acciones (⋯): View / Edit / Delete, extensible con `extraItems`
 * (enlaces, callbacks o contenido custom) y soporte de Edit/View como
 * acción (`onEdit` / `onView`) en lugar de navegación.
 */
export function ResourceActionsMenu({
    showHref,
    onView,
    editHref,
    onEdit,
    onDelete,
    labels = {},
    extraItems = [],
}: ResourceActionsMenuProps) {
    const {
        trigger = 'Actions',
        view = 'View',
        edit = 'Edit',
        delete: deleteLabel = 'Delete',
    } = labels;

    const hasViewAction = onView !== undefined;
    const hasViewLink = showHref !== undefined && !hasViewAction;
    const hasView = hasViewLink || hasViewAction;

    const hasEditAction = onEdit !== undefined;
    const hasEditLink = editHref !== undefined && !hasEditAction;
    const hasEdit = hasEditLink || hasEditAction;

    const startExtras = extrasForPlacement(extraItems, 'start');
    const afterViewExtras = extrasForPlacement(extraItems, 'after-view');
    const afterEditExtras = extrasForPlacement(extraItems, 'after-edit');
    const beforeDeleteExtras = extrasForPlacement(extraItems, 'before-delete');
    const endExtras = extrasForPlacement(extraItems, 'end');

    const mainHasContent =
        startExtras.length > 0 ||
        hasView ||
        afterViewExtras.length > 0 ||
        hasEdit ||
        afterEditExtras.length > 0;

    return (
        <div className="flex justify-end">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 shrink-0"
                        aria-label={trigger}
                    >
                        <MoreHorizontal className="size-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-40">
                    {startExtras.map(renderExtraItem)}

                    {hasViewLink && (
                        <DropdownMenuItem asChild>
                            <Link href={showHref}>{view}</Link>
                        </DropdownMenuItem>
                    )}
                    {hasViewAction && (
                        <DropdownMenuItem
                            onSelect={(e) => {
                                e.preventDefault();
                                onView();
                            }}
                        >
                            {view}
                        </DropdownMenuItem>
                    )}

                    {afterViewExtras.map(renderExtraItem)}

                    {hasEditLink && (
                        <DropdownMenuItem asChild>
                            <Link href={editHref}>{edit}</Link>
                        </DropdownMenuItem>
                    )}
                    {hasEditAction && (
                        <DropdownMenuItem
                            onSelect={(e) => {
                                e.preventDefault();
                                onEdit();
                            }}
                        >
                            {edit}
                        </DropdownMenuItem>
                    )}

                    {afterEditExtras.map(renderExtraItem)}

                    {(mainHasContent || beforeDeleteExtras.length > 0) && (
                        <DropdownMenuSeparator />
                    )}

                    {beforeDeleteExtras.map(renderExtraItem)}
                    {onDelete && (

                        <DropdownMenuItem
                            variant="destructive"
                            onSelect={(e) => {
                                e.preventDefault();
                                onDelete();
                            }}
                        >
                            {deleteLabel}
                        </DropdownMenuItem>
                    )}

                    {endExtras.map(renderExtraItem)}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
