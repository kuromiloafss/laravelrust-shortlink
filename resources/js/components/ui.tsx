import { Link } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

import type { LinkStatus, PaginatorLink } from '../types';

export const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 aria-invalid:border-red-400';

export const primaryButtonClass =
    'inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60';

export const secondaryButtonClass =
    'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60';

export function Field({
    label,
    htmlFor,
    error,
    hint,
    children,
}: {
    label: string;
    htmlFor: string;
    error?: string;
    hint?: string;
    children: ReactNode;
}) {
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={htmlFor} className="text-sm font-medium text-slate-700">
                {label}
            </label>
            {children}
            {error ? (
                <p className="text-sm text-red-600">{error}</p>
            ) : (
                hint && <p className="text-xs text-slate-500">{hint}</p>
            )}
        </div>
    );
}

export function Spinner() {
    return (
        <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
    );
}

const statusStyles: Record<LinkStatus, { label: string; className: string }> = {
    active: { label: 'Aktif', className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
    inactive: { label: 'Nonaktif', className: 'bg-slate-100 text-slate-600 ring-slate-500/20' },
    expired: { label: 'Kedaluwarsa', className: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
};

export function StatusBadge({ status }: { status: LinkStatus }) {
    const { label, className } = statusStyles[status];

    return (
        <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${className}`}
        >
            {label}
        </span>
    );
}

export function CopyButton({ text }: { text: string }) {
    const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setState('copied');
        } catch {
            setState('failed');
        }

        setTimeout(() => setState('idle'), 1500);
    };

    const label = { idle: 'Salin', copied: 'Tersalin!', failed: 'Gagal' }[state];

    return (
        <button type="button" onClick={copy} className={secondaryButtonClass}>
            {label}
        </button>
    );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
    return (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <p className="font-medium text-slate-900">{title}</p>
            <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
    );
}

export function Pagination({ links }: { links: PaginatorLink[] }) {
    if (links.length <= 3) {
        return null;
    }

    return (
        <nav className="flex flex-wrap items-center gap-1" aria-label="Navigasi halaman">
            {links.map((link, index) => {
                const label = link.label
                    .replace('&laquo; Previous', '‹ Sebelumnya')
                    .replace('Next &raquo;', 'Berikutnya ›');
                const base = 'rounded-md px-3 py-1.5 text-sm';

                return link.url ? (
                    <Link
                        key={index}
                        href={link.url}
                        preserveScroll
                        className={`${base} ${link.active ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                    >
                        {label}
                    </Link>
                ) : (
                    <span key={index} className={`${base} text-slate-400`}>
                        {label}
                    </span>
                );
            })}
        </nav>
    );
}
