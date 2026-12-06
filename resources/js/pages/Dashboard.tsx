import { Link } from '@inertiajs/react';
import { ArrowUpRight, CircleCheck, CircleOff, Link2, MessageCircle, MousePointerClick, Plus } from 'lucide-react';

import { Card, CopyButton, EmptyState, IconTile, StatCard, StatusBadge, table, WhatsappBadge } from '../components/ui';
import AppLayout from '../layouts/AppLayout';
import { formatDateTime, formatNumber, shortUrl } from '../lib/format';
import type { ShortLink } from '../types';

type Props = {
    stats: { total_links: number; active_links: number; total_clicks: number };
    recent: ShortLink[];
};

export default function Dashboard({ stats, recent }: Props) {
    return (
        <AppLayout title="Dashboard">
            <div className="grid gap-4 lg:grid-cols-3">
                <section className="flex flex-col justify-between gap-8 rounded-3xl bg-sky p-6 lg:col-span-2">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold text-ink/70">Total klik</p>
                            <p className="mt-2 text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl">
                                {formatNumber(stats.total_clicks)}
                            </p>
                            <p className="mt-2 text-sm text-muted">Jumlah kunjungan ke semua shortlink Anda.</p>
                        </div>
                        <IconTile icon={MousePointerClick} />
                    </div>
                    <Link
                        href="/links"
                        className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold hover:bg-white/80"
                    >
                        Lihat semua link
                        <ArrowUpRight aria-hidden className="size-4" />
                    </Link>
                </section>

                <CreateLinkCta />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <StatCard label="Total link" value={formatNumber(stats.total_links)} icon={Link2} tone="lavender" />
                <StatCard label="Link aktif" value={formatNumber(stats.active_links)} icon={CircleCheck} tone="mint" />
                <StatCard
                    label="Nonaktif atau kedaluwarsa"
                    value={formatNumber(stats.total_links - stats.active_links)}
                    icon={CircleOff}
                    tone="butter"
                />
            </div>

            <Card className="mt-4">
                <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold">Link terbaru</h2>
                    <Link href="/links" className="text-sm font-semibold text-muted hover:text-ink">
                        Lihat semua
                    </Link>
                </div>

                {recent.length === 0 ? (
                    <EmptyState
                        title="Belum ada shortlink"
                        description="Buat shortlink pertama Anda dari halaman Link Saya."
                    />
                ) : (
                    <div className={table.wrapper}>
                        <table className={table.table}>
                            <thead>
                                <tr>
                                    <th className={table.th}>Link</th>
                                    <th className={table.th}>Tujuan</th>
                                    <th className={`${table.th} text-right`}>Klik</th>
                                    <th className={table.th}>Status</th>
                                    <th className={table.th}>
                                        <span className="sr-only">Aksi</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {recent.map((link) => (
                                    <tr key={link.id}>
                                        <td className={table.td}>
                                            <div className="flex items-center gap-3">
                                                <IconTile
                                                    icon={link.whatsapp_link ? MessageCircle : Link2}
                                                    tone="dark"
                                                />
                                                <div className="min-w-0">
                                                    <p className="truncate font-bold">/{link.code}</p>
                                                    <p className="text-xs text-muted">
                                                        {formatDateTime(link.created_at)}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className={`${table.td} max-w-64`}>
                                            {link.whatsapp_link && <WhatsappBadge />}
                                            <p className="truncate text-muted">{link.url}</p>
                                        </td>
                                        <td
                                            className={`${table.td} text-right font-bold tabular-nums ${link.clicks > 0 ? 'text-positive' : 'text-muted'}`}
                                        >
                                            {formatNumber(link.clicks)}
                                        </td>
                                        <td className={table.td}>
                                            <StatusBadge status={link.status} />
                                        </td>
                                        <td className={`${table.td} pr-0 text-right`}>
                                            <CopyButton text={shortUrl(link.code)} compact />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </AppLayout>
    );
}

function CreateLinkCta() {
    return (
        <section className="relative flex flex-col justify-between gap-8 overflow-hidden rounded-3xl bg-ink p-6 text-white">
            <svg
                aria-hidden
                viewBox="0 0 200 200"
                className="pointer-events-none absolute -right-16 -bottom-16 size-64 text-white/10"
                fill="none"
                stroke="currentColor"
            >
                {[30, 55, 80, 105].map((radius) => (
                    <circle key={radius} cx="100" cy="100" r={radius} />
                ))}
            </svg>

            <p className="relative text-2xl leading-snug font-bold">
                Bagikan link yang{' '}
                <span className="rounded-full border border-white/40 px-2.5 py-0.5 whitespace-nowrap">rapi</span> dan
                mudah diingat.
            </p>
            <Link
                href="/links#buat-shortlink"
                className="relative inline-flex w-fit items-center gap-2 rounded-full bg-sky-strong px-5 py-2.5 text-sm font-bold text-ink hover:bg-sky"
            >
                <Plus aria-hidden className="size-4" />
                Buat Shortlink Baru
            </Link>
        </section>
    );
}
