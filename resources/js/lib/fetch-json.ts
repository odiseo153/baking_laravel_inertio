/**
 * Peticiones JSON autenticadas (cookie de sesión + token CSRF de Laravel).
 */
export function getXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }

    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);

    return match ? decodeURIComponent(match[1]) : '';
}

export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
    const headers = new Headers(init?.headers);

    headers.set('Accept', 'application/json');
    headers.set('X-Requested-With', 'XMLHttpRequest');

    const token = getXsrfToken();

    if (token) {
        headers.set('X-XSRF-TOKEN', token);
    }

    const res = await fetch(url, {
        ...init,
        credentials: 'same-origin',
        headers,
    });

    if (!res.ok) {
        const text = await res.text();
        let message = res.statusText || 'Request failed';

        try {
            const parsed = JSON.parse(text) as { message?: string; error?: string };

            message = parsed.message ?? parsed.error ?? message;
        } catch {
            if (text) {
                message = text;
            }
        }

        throw new Error(message);
    }

    return res.json() as Promise<T>;
}
