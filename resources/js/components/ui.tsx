import { Link } from '@inertiajs/react';
import { Check, Copy, Link2, Loader2, type LucideIcon, MessageCircle } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import type { LinkStatus, PaginatorLink } from '../types';

export const inputClass =
    'w-full rounded-2xl border border-transparent bg-field px-4 py-2.5 text-sm text-ink outline-none placeholder:text-muted/70 focus:border-sky-strong focus:bg-white focus:ring-4 focus:ring-sky aria-invalid:border-red-300 aria-invalid:bg-red-50/40';

export const primaryButtonClass =
    'inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-strong disabled:cursor-not-allowed disabled:opacity-60';

export const secondaryButtonClass =
    'inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-field focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-strong disabled:cursor-not-allowed disabled:opacity-60';

export const iconButtonClass =
    'inline-grid size-9 place-items-center rounded-full border border-line bg-white text-ink hover:bg-field focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-strong disabled:cursor-not-allowed disabled:opacity-50';

export const checkboxClass = 'size-4 rounded border-line accent-ink';

export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
    const box = size === 'lg' ? 'size-14 rounded-2xl' : 'size-11 rounded-2xl';

    return (
        <span className={`grid place-items-center bg-cream text-ink ${box}`}>
            <Link2 aria-hidden className={size === 'lg' ? 'size-7' : 'size-5'} strokeWidth={2.5} />
        </span>
    );
}

export function Card({ className = '', children }: { className?: string; children: ReactNode }) {
    return <section className={`rounded-3xl border border-line bg-white p-5 sm:p-6 ${className}`}>{children}</section>;
}

export function IconTile({ icon: Icon, tone = 'light' }: { icon: LucideIcon; tone?: 'light' | 'dark' }) {
    const style = tone === 'dark' ? 'bg-ink text-white' : 'bg-white text-ink';

    return (
        <span className={`grid size-10 shrink-0 place-items-center rounded-2xl ${style}`}>
            <Icon aria-hidden className="size-5" />
        </span>
    );
}

const statTones = {
    sky: 'bg-sky',
    lavender: 'bg-lavender',
    mint: 'bg-mint',
    butter: 'bg-butter',
} as const;

export function StatCard({
    label,
    value,
    icon,
    tone,
}: {
    label: string;
    value: string;
    icon: LucideIcon;
    tone: keyof typeof statTones;
}) {
    return (
        <div className={`flex flex-col gap-5 rounded-3xl p-5 ${statTones[tone]}`}>
            <div>
                <p className="text-3xl font-extrabold tracking-tight text-ink tabular-nums">{value}</p>
                <p className="mt-1 text-sm text-muted">{label}</p>
            </div>
            <IconTile icon={icon} />
        </div>
    );
}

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
            <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
                {label}
            </label>
            {children}
            {error ? (
                <p className="text-sm text-red-600">{error}</p>
            ) : (
                hint && <p className="text-xs text-muted">{hint}</p>
            )}
        </div>
    );
}

export function Spinner() {
    return <Loader2 aria-hidden className="size-4 animate-spin" />;
}

const statusStyles: Record<LinkStatus, { label: string; className: string }> = {
    active: { label: 'Aktif', className: 'bg-mint text-positive' },
    inactive: { label: 'Nonaktif', className: 'bg-field text-muted' },
    expired: { label: 'Kedaluwarsa', className: 'bg-red-50 text-red-600' },
};

export function StatusBadge({ status }: { status: LinkStatus }) {
    const { label, className } = statusStyles[status];

    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>
            {label}
        </span>
    );
}

export function CopyButton({ text, compact = false }: { text: string; compact?: boolean }) {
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

    const label = { idle: 'Salin', copied: 'Tersalin!', failed: 'Gagal menyalin' }[state];
    const Icon = state === 'copied' ? Check : Copy;

    if (compact) {
        return (
            <button type="button" onClick={copy} className={iconButtonClass} aria-label={label} title={label}>
                <Icon aria-hidden className="size-4" />
            </button>
        );
    }

    return (
        <button type="button" onClick={copy} className={secondaryButtonClass}>
            <Icon aria-hidden className="size-4" />
            {label}
        </button>
    );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
    return (
        <div className="flex flex-col items-center rounded-3xl bg-field px-6 py-12 text-center">
            <Logo />
            <p className="mt-4 font-bold text-ink">{title}</p>
            <p className="mt-1 text-sm text-muted">{description}</p>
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
                const base = 'rounded-full px-3.5 py-1.5 text-sm font-medium';

                return link.url ? (
                    <Link
                        key={index}
                        href={link.url}
                        preserveScroll
                        aria-current={link.active ? 'page' : undefined}
                        className={`${base} ${link.active ? 'bg-ink text-white' : 'text-ink hover:bg-field'}`}
                    >
                        {label}
                    </Link>
                ) : (
                    <span key={index} className={`${base} text-muted/60`}>
                        {label}
                    </span>
                );
            })}
        </nav>
    );
}

/** Kelas bersama untuk tabel tanpa border. */
export const table = {
    wrapper: '-mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6',
    table: 'w-full min-w-[640px] text-left text-sm',
    th: 'pb-3 text-xs font-medium text-muted',
    td: 'py-3 pr-4 align-middle',
};

export function WhatsappBadge() {
    return (
        <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-mint px-2 py-0.5 text-xs font-semibold text-ink">
            <MessageCircle aria-hidden className="size-3" />
            WhatsApp
        </span>
    );
}
