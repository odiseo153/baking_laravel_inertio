/**
 * Lee el cuerpo de una respuesta HTTP fallida y devuelve un texto legible
 * (mensaje de Laravel, errores de validación, etc.).
 */
export async function parseApiErrorBody(res: Response): Promise<string> {
    const text = await res.text();
    let body: unknown;

    try {
        body = text ? JSON.parse(text) : null;
    } catch {
        return text.trim() !== '' ? text.trim() : `Error HTTP ${res.status}`;
    }

    if (!body || typeof body !== 'object') {
        return `Error HTTP ${res.status}`;
    }

    const o = body as Record<string, unknown>;
    const parts: string[] = [];

    if (typeof o.message === 'string' && o.message !== '') {
        parts.push(o.message);
    }

    if (o.errors && typeof o.errors === 'object' && !Array.isArray(o.errors)) {
        const errs = o.errors as Record<string, unknown>;
        for (const [key, val] of Object.entries(errs)) {
            if (Array.isArray(val)) {
                for (const m of val) {
                    if (typeof m === 'string') {
                        parts.push(`${key}: ${m}`);
                    }
                }
            } else if (typeof val === 'string') {
                parts.push(`${key}: ${val}`);
            }
        }
    }

    const unique = [...new Set(parts)];

    if (unique.length > 0) {
        return unique.join('\n');
    }

    return `Error HTTP ${res.status}`;
}
