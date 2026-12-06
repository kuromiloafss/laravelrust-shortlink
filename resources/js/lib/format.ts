const dateTime = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const number = new Intl.NumberFormat('id-ID');

export function formatDateTime(value: string): string {
    return dateTime.format(new Date(value));
}

export function formatNumber(value: number): string {
    return number.format(value);
}

export function shortUrl(code: string): string {
    return `${window.location.origin}/${code}`;
}

/** Nilai untuk `<input type="datetime-local">` dalam zona waktu browser pemilik link. */
export function toLocalInput(value: string | null): string {
    if (!value) {
        return '';
    }

    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60_000;

    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

/** Ubah nilai datetime-local menjadi RFC 3339 (UTC) yang diterima server, atau null bila kosong. */
export function toTimestamp(value: unknown): string | null {
    if (typeof value !== 'string' || value === '') {
        return null;
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? value : date.toISOString();
}
