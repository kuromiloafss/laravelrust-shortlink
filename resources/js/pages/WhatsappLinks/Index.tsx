import { Form, Link, router } from '@inertiajs/react';
import { MessageCircle, Pencil, QrCode, Trash2 } from 'lucide-react';
import { useState } from 'react';

import {
    Card,
    CopyButton,
    EmptyState,
    IconTile,
    iconButtonClass,
    inputClass,
    Pagination,
    primaryButtonClass,
    Spinner,
    StatusBadge,
    table,
} from '../../components/ui';
import WhatsappFields from '../../components/WhatsappFields';
import AppLayout from '../../layouts/AppLayout';
import { formatNumber, shortUrl } from '../../lib/format';
import type { Paginator, WhatsappLink } from '../../types';

export default function Index({ whatsapp_links }: { whatsapp_links: Paginator<WhatsappLink> }) {
    return (
        <AppLayout title="WhatsApp Generator">
            <section className="rounded-3xl bg-mint p-5 sm:p-6">
                <h2 className="text-lg font-bold">Buat link WhatsApp</h2>
                <p className="mb-5 text-sm text-muted">
                    Dapatkan shortlink dan QR code yang membuka chat WhatsApp dengan pesan otomatis.
                </p>

                <Form action="/whatsapp-links" method="post" className="flex flex-col gap-5">
                    {({ errors, processing }) => (
                        <>
                            <WhatsappFields errors={errors} withAlias fieldClass={`${inputClass} bg-white`} />
                            <div>
                                <button type="submit" disabled={processing} className={primaryButtonClass}>
                                    {processing && <Spinner />}
                                    {processing ? 'Membuat...' : 'Buat link WhatsApp'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </section>

            <Card className="mt-4">
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-lg font-bold">Link WhatsApp Anda</h2>
                    {whatsapp_links.total > 0 && (
                        <span className="text-sm text-muted">
                            {whatsapp_links.from}–{whatsapp_links.to} dari {formatNumber(whatsapp_links.total)}
                        </span>
                    )}
                </div>

                {whatsapp_links.data.length === 0 ? (
                    <EmptyState
                        title="Belum ada link WhatsApp"
                        description="Link WhatsApp yang Anda buat akan muncul di sini."
                    />
                ) : (
                    <div className={table.wrapper}>
                        <table className={`${table.table} min-w-[760px]`}>
                            <thead>
                                <tr>
                                    <th className={table.th}>Nama</th>
                                    <th className={table.th}>Nomor</th>
                                    <th className={`${table.th} text-right`}>Klik</th>
                                    <th className={table.th}>Status</th>
                                    <th className={`${table.th} text-right`}>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {whatsapp_links.data.map((whatsappLink) => (
                                    <WhatsappRow key={whatsappLink.id} whatsappLink={whatsappLink} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="mt-4">
                    <Pagination links={whatsapp_links.links} />
                </div>
            </Card>
        </AppLayout>
    );
}

function WhatsappRow({ whatsappLink }: { whatsappLink: WhatsappLink }) {
    const [busy, setBusy] = useState(false);
    const { link } = whatsappLink;
    const label = whatsappLink.name ?? `/${link.code}`;

    const destroy = () => {
        if (!confirm(`Hapus link WhatsApp "${label}" beserta shortlink /${link.code}?`)) {
            return;
        }

        setBusy(true);
        router.delete(`/whatsapp-links/${whatsappLink.id}`, { preserveScroll: true, onFinish: () => setBusy(false) });
    };

    return (
        <tr className={busy ? 'opacity-50' : ''}>
            <td className={table.td}>
                <div className="flex items-center gap-3">
                    <IconTile icon={MessageCircle} tone="dark" />
                    <div className="min-w-0">
                        <Link
                            href={`/whatsapp-links/${whatsappLink.id}`}
                            className="block truncate font-bold hover:underline"
                        >
                            {whatsappLink.name ?? 'Tanpa nama'}
                        </Link>
                        <p className="truncate text-xs text-muted">{shortUrl(link.code).replace(/^https?:\/\//, '')}</p>
                    </div>
                </div>
            </td>
            <td className={`${table.td} whitespace-nowrap text-muted tabular-nums`}>+{whatsappLink.phone}</td>
            <td
                className={`${table.td} text-right font-bold tabular-nums ${link.clicks > 0 ? 'text-positive' : 'text-muted'}`}
            >
                {formatNumber(link.clicks)}
            </td>
            <td className={table.td}>
                <StatusBadge status={link.status} />
            </td>
            <td className={`${table.td} pr-0`}>
                <div className="flex items-center justify-end gap-1.5">
                    <CopyButton text={shortUrl(link.code)} compact />
                    <Link
                        href={`/whatsapp-links/${whatsappLink.id}`}
                        className={iconButtonClass}
                        aria-label={`QR code dan detail ${label}`}
                        title="QR code & detail"
                    >
                        <QrCode aria-hidden className="size-4" />
                    </Link>
                    <Link
                        href={`/whatsapp-links/${whatsappLink.id}/edit`}
                        className={iconButtonClass}
                        aria-label={`Edit ${label}`}
                        title="Edit"
                    >
                        <Pencil aria-hidden className="size-4" />
                    </Link>
                    <button
                        type="button"
                        onClick={destroy}
                        disabled={busy}
                        className={`${iconButtonClass} text-red-600 hover:bg-red-50`}
                        aria-label={`Hapus ${label}`}
                        title="Hapus"
                    >
                        <Trash2 aria-hidden className="size-4" />
                    </button>
                </div>
            </td>
        </tr>
    );
}
