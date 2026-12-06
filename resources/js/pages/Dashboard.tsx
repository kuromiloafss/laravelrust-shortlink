import { Link, usePage } from '@inertiajs/react';

import { CopyButton, EmptyState, primaryButtonClass, StatusBadge } from '../components/ui';
import AppLayout from '../layouts/AppLayout';
import { formatNumber, shortUrl } from '../lib/format';
import type { ShortLink } from '../types';

type Props = {
    stats: { total_links: number; active_links: number; total_clicks: number };
    recent: ShortLink[];
};

export default function Dashboard({ stats, recent }: Props) {
    const user = usePage().props.auth.user;

    const cards = [
        { label: 'Total shortlink', value: stats.total_links },
        { label: 'Shortlink aktif', value: stats.active_links },
        { label: 'Total klik', value: stats.total_clicks },
    ];

    return (
        <AppLayout
            title="Dashboard"
            actions={
                <Link href="/links" className={primaryButtonClass}>
                    + Buat shortlink
                </Link>
            }
        >
            <p className="mb-6 text-slate-600">Halo, {user?.name}. Ini ringkasan shortlink Anda.</p>

            <div className="grid gap-4 sm:grid-cols-3">
                {cards.map((card) => (
                    <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                        <p className="text-sm text-slate-500">{card.label}</p>
                        <p className="mt-2 text-3xl font-semibold tabular-nums">{formatNumber(card.value)}</p>
                    </div>
                ))}
            </div>

            <div className="mt-8 flex items-center justify-between">
                <h2 className="font-semibold">Shortlink terbaru</h2>
                <Link href="/links" className="text-sm font-medium text-indigo-600 hover:underline">
                    Lihat semua
                </Link>
            </div>

            <div className="mt-3">
                {recent.length === 0 ? (
                    <EmptyState
                        title="Belum ada shortlink"
                        description="Buat shortlink pertama Anda dari halaman Shortlink."
                    />
                ) : (
                    <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
                        {recent.map((link) => (
                            <li key={link.id} className="flex items-center gap-3 px-4 py-3">
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-medium text-indigo-600">/{link.code}</p>
                                    <p className="truncate text-sm text-slate-500">{link.url}</p>
                                </div>
                                <StatusBadge status={link.status} />
                                <span className="hidden text-sm whitespace-nowrap text-slate-600 sm:inline">
                                    {formatNumber(link.clicks)} klik
                                </span>
                                <CopyButton text={shortUrl(link.code)} />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </AppLayout>
    );
}
