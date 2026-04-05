/* eslint-disable @stylistic/padding-line-between-statements */
/* eslint-disable curly */
import { Input } from '@headlessui/react';
import { Head, Link, router } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import ApiErrorDialog from '@/components/api-error-dialog';
import ConfirmDeleteDialog from '@/components/confirm-delete-dialog';
import { EnumTableCell } from '@/components/enum-badge';
import { ResourceActionsMenu } from '@/components/resource-actions-menu';
import { ScrollableTableShell } from '@/components/scrollable-table-shell';
import { UserEditModal } from '@/components/user-edit-modal';
import type { KycLevel, UserRole, UserStatus } from '@/enums';
import { ENTITY_ENUM_RESOLVERS } from '@/lib/entity-enum-columns';
import { parseApiErrorBody } from '@/lib/parse-api-error';
import routes from '@/routes/users';

type User = {
    id: string;
    name: string;
    username: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    kyc_level: KycLevel;
    created_at: string;
};

type PaginatedUsers = {
    data: User[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    next_page_url: string | null;
    prev_page_url: string | null;
};

type ApiPaginatedUsersJson = {
    data: User[];
    links: { first: string | null; last: string | null; prev: string | null; next: string | null };
    meta: { current_page: number; last_page: number; per_page: number; total: number };
};

function mapApiUsersToPaginated(json: ApiPaginatedUsersJson): PaginatedUsers {
    return {
        data: json.data,
        current_page: json.meta.current_page,
        last_page: json.meta.last_page,
        per_page: json.meta.per_page,
        total: json.meta.total,
        next_page_url: json.links.next,
        prev_page_url: json.links.prev,
    };
}

const API_USERS_INDEX = '/api/users';

export default function UserIndex({ items }: { items: PaginatedUsers }) {
    const [deleteUserId, setDeleteUserId] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [searchResults, setSearchResults] = useState<PaginatedUsers | null>(null);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchFailed, setSearchFailed] = useState(false);
    const [apiErrorOpen, setApiErrorOpen] = useState(false);
    const [apiErrorMessage, setApiErrorMessage] = useState('');
    const [editUserId, setEditUserId] = useState<string | null>(null);

    const fetchJson = useCallback(async (url: string, signal?: AbortSignal) => {
        const res = await fetch(url, {
            signal,
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
            credentials: 'same-origin',
        });
        if (!res.ok) {
            const message = await parseApiErrorBody(res);
            throw new Error(message);
        }
        return res.json() as Promise<ApiPaginatedUsersJson>;
    }, []);

    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(search.trim()), 350);
        return () => clearTimeout(t);
    }, [search]);

    useEffect(() => {
        if (!debouncedSearch) {
            setSearchResults(null);
            setSearchFailed(false);
            setSearchLoading(false);
            return;
        }

        const ac = new AbortController();
        setSearchLoading(true);
        setSearchFailed(false);

        const params = new URLSearchParams({
            'filter[name]': debouncedSearch,
            per_page: String(items.per_page),
        });

        fetchJson(`${API_USERS_INDEX}?${params.toString()}`, ac.signal)
            .then((json) => {
                setSearchResults(mapApiUsersToPaginated(json));
            })
            .catch((err: Error) => {
                if (err.name === 'AbortError') {
                    return;
                }
                setSearchResults(null);
                setSearchFailed(true);
                setApiErrorMessage(err.message);
                setApiErrorOpen(true);
            })
            .finally(() => {
                setSearchLoading(false);
            });

        return () => ac.abort();
    }, [debouncedSearch, items.per_page, fetchJson]);

    async function loadSearchPage(url: string | null) {
        if (!url) {
            return;
        }
        setSearchLoading(true);
        setSearchFailed(false);
        try {
            const json = await fetchJson(url);
            setSearchResults(mapApiUsersToPaginated(json));
        } catch (err) {
            setSearchFailed(true);
            setApiErrorMessage(err instanceof Error ? err.message : 'Error desconocido');
            setApiErrorOpen(true);
        } finally {
            setSearchLoading(false);
        }
    }

    const isSearchMode = debouncedSearch.length > 0;
    const display = isSearchMode ? searchResults : items;

    function confirmDeleteUser() {
        if (!deleteUserId) return;
        const id = deleteUserId;
        setDeleteUserId(null);
        router.delete(routes.destroy(id));
    }

    return (
        <>
            <Head title="Users" />
            <ConfirmDeleteDialog
                open={deleteUserId !== null}
                onOpenChange={(open) => !open && setDeleteUserId(null)}
                title="Delete this user?"
                description="This user will be removed permanently. This action cannot be undone."
                confirmLabel="Delete user"
                onConfirm={confirmDeleteUser}
            />
            <ApiErrorDialog
                open={apiErrorOpen}
                onOpenChange={setApiErrorOpen}
                message={apiErrorMessage}
            />
            <UserEditModal
                userId={editUserId}
                open={editUserId !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditUserId(null);
                    }
                }}
            />

            <div className="flex min-w-0 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Users</h1>
                        <p className="text-sm text-muted-foreground">
                            {isSearchMode && display ? (
                                `${display.total} found · page ${display.current_page} of ${display.last_page}`
                            ) : (
                                `${items.total} total · page ${items.current_page} of ${items.last_page}`
                            )}
                        </p>
                    </div>
                    <div className="flex flex-col gap-3 sm:items-end">
                        <Link
                            href={routes.create()}
                            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
                        >
                            + New user
                        </Link>

                        <div className="relative w-full min-w-56 sm:w-64">
                        <Input
                            placeholder="Search by name…"
                            className="w-full pl-10 pr-4 py-2 rounded-md border border-input bg-background shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            autoComplete="off"
                        />
                        <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground flex items-center">
                            <svg
                                className="size-4"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                            >
                                <circle cx="11" cy="11" r="7" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                        </span>
                        </div>
                    </div>
                </div>



                {/* Table */}
                <ScrollableTableShell>
                    <table className="w-full min-w-max text-sm">
                        <thead>
                            <tr className="border-b bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                <th className="px-4 py-3">Name</th>
                                <th className="px-4 py-3">Username</th>
                                <th className="px-4 py-3">Email</th>
                                <th className="px-4 py-3">Role</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">KYC</th>
                                <th className="px-4 py-3">Created</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {isSearchMode && searchLoading && !searchResults ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">
                                        Searching…
                                    </td>
                                </tr>
                            ) : isSearchMode && searchFailed ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-10 text-center text-destructive">
                                        Could not load search results. Try again.
                                    </td>
                                </tr>
                            ) : !display || display.data.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">
                                        No users found.
                                    </td>
                                </tr>
                            ) : (
                                display.data.map((user) => (
                                    <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                                        <td className="px-4 py-3 font-medium">{user.name}</td>
                                        <td className="px-4 py-3 text-muted-foreground">{user.username}</td>
                                        <td className="px-4 py-3">{user.email}</td>
                                        <td className="px-4 py-3">
                                            <EnumTableCell
                                                columnKey="role"
                                                value={user.role}
                                                resolvers={ENTITY_ENUM_RESOLVERS.user}
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <EnumTableCell
                                                columnKey="status"
                                                value={user.status}
                                                resolvers={ENTITY_ENUM_RESOLVERS.user}
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <EnumTableCell
                                                columnKey="kyc_level"
                                                value={user.kyc_level}
                                                resolvers={ENTITY_ENUM_RESOLVERS.user}
                                            />
                                        </td>
                                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                            {user.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <ResourceActionsMenu
                                                showHref={routes.show(user.id)}
                                                onEdit={() => setEditUserId(user.id)}
                                                onDelete={() => setDeleteUserId(user.id)}
                                            />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </ScrollableTableShell>

                {/* Pagination */}
                {display && display.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>
                            Page {display.current_page} of {display.last_page}
                        </span>
                        <div className="flex gap-2">
                            {isSearchMode ? (
                                <>
                                    <button
                                        type="button"
                                        disabled={!display.prev_page_url || searchLoading}
                                        onClick={() => loadSearchPage(display.prev_page_url)}
                                        className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
                                    >
                                        ← Previous
                                    </button>
                                    <button
                                        type="button"
                                        disabled={!display.next_page_url || searchLoading}
                                        onClick={() => loadSearchPage(display.next_page_url)}
                                        className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
                                    >
                                        Next →
                                    </button>
                                </>
                            ) : (
                                <>
                                    {items.prev_page_url && (
                                        <Link
                                            href={items.prev_page_url}
                                            className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
                                        >
                                            ← Previous
                                        </Link>
                                    )}
                                    {items.next_page_url && (
                                        <Link
                                            href={items.next_page_url}
                                            className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
                                        >
                                            Next →
                                        </Link>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

UserIndex.layout = {
    breadcrumbs: [{ title: 'Users', href: routes.index() }],
};
