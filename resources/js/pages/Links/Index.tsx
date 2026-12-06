import { Form, Link, router } from '@inertiajs/react';
import { Link2, MessageCircle, Pencil, Power, Trash2 } from 'lucide-react';
import { useState } from 'react';

import {
    Card,
    CopyButton,
    EmptyState,
    Field,
    IconTile,
    iconButtonClass,
    inputClass,
    Pagination,
    primaryButtonClass,
    Spinner,
    StatusBadge,
    table,
    WhatsappBadge,
} from '../../components/ui';
import AppLayout from '../../layouts/AppLayout';
import { formatDateTime, formatNumber, shortUrl, toTimestamp } from '../../lib/format';
import type { Paginator, ShortLink } from '../../types';

export default function Index({ links }: { links: Paginator<ShortLink> }) {
    return (
        <AppLayout title="Link Saya">
            <section id="buat-shortlink" className="scroll-mt-6 rounded-3xl bg-sky p-5 sm:p-6">
                <h2 className="text-lg font-bold">Buat shortlink baru</h2>
                <p className="mb-5 text-sm text-muted">Tempel link panjang, dapatkan link pendek.</p>

                <Form
                    action="/links"
                    method="post"
                    resetOnSuccess
                    options={{ preserveScroll: true }}
                    transform={(data) => ({ ...data, expires_at: toTimestamp(data.expires_at) })}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="sm:col-span-2">
                                <Field label="URL tujuan" htmlFor="url" error={errors.url}>
                                    <input
                                        id="url"
                                        name="url"
                                        type="url"
                                        required
                                        placeholder="https://contoh.com/halaman-yang-panjang"
                                        aria-invalid={Boolean(errors.url)}
                                        className={`${inputClass} bg-white`}
                                    />
                                </Field>
                            </div>

                            <Field
                                label="Alias (opsional)"
                                htmlFor="code"
                                error={errors.code}
                                hint="3–30 karakter: huruf, angka, - atau _. Kosongkan untuk kode acak."
                            >
                                <input
                                    id="code"
                                    name="code"
                                    placeholder="promo-desember"
                                    aria-invalid={Boolean(errors.code)}
                                    className={`${inputClass} bg-white`}
                                />
                            </Field>

                            <Field
                                label="Kedaluwarsa (opsional)"
                                htmlFor="expires_at"
                                error={errors.expires_at}
                                hint="Setelah waktu ini link berhenti mengarahkan."
                            >
                                <input
                                    id="expires_at"
                                    name="expires_at"
                                    type="datetime-local"
                                    aria-invalid={Boolean(errors.expires_at)}
                                    className={`${inputClass} bg-white`}
                                />
                            </Field>

                            <div className="sm:col-span-2">
                                <button type="submit" disabled={processing} className={primaryButtonClass}>
                                    {processing && <Spinner />}
                                    {processing ? 'Menyimpan...' : 'Pendekkan'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </section>

            <Card className="mt-4">
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-lg font-bold">Shortlink Anda</h2>
                    {links.total > 0 && (
                        <span className="text-sm text-muted">
                            {links.from}–{links.to} dari {formatNumber(links.total)}
                        </span>
                    )}
                </div>

                {links.data.length === 0 ? (
                    <EmptyState
                        title="Belum ada shortlink"
                        description="Shortlink yang Anda buat akan muncul di sini."
                    />
                ) : (
                    <div className={table.wrapper}>
                        <table className={`${table.table} min-w-[760px]`}>
                            <thead>
                                <tr>
                                    <th className={table.th}>Link</th>
                                    <th className={table.th}>Tujuan</th>
                                    <th className={`${table.th} text-right`}>Klik</th>
                                    <th className={table.th}>Status</th>
                                    <th className={`${table.th} text-right`}>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {links.data.map((link) => (
                                    <LinkRow key={link.id} link={link} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="mt-4">
                    <Pagination links={links.links} />
                </div>
            </Card>
        </AppLayout>
    );
}

function LinkRow({ link }: { link: ShortLink }) {
    const [busy, setBusy] = useState(false);

    const visit = (action: () => void) => {
        setBusy(true);
        action();
    };

    const toggle = () =>
        visit(() =>
            router.patch(
                `/links/${link.id}`,
                { is_active: !link.is_active },
                { preserveScroll: true, onFinish: () => setBusy(false) },
            ),
        );

    const generator = link.whatsapp_link;

    const destroy = () => {
        const warning = generator
            ? `Hapus shortlink /${link.code}? Generator WhatsApp dan QR code-nya ikut terhapus.`
            : `Hapus shortlink /${link.code}? Tindakan ini tidak bisa dibatalkan.`;

        if (!confirm(warning)) {
            return;
        }

        visit(() => router.delete(`/links/${link.id}`, { preserveScroll: true, onFinish: () => setBusy(false) }));
    };

    const toggleLabel = link.is_active ? `Nonaktifkan /${link.code}` : `Aktifkan /${link.code}`;

    return (
        <tr className={busy ? 'opacity-50' : ''}>
            <td className={table.td}>
                <div className="flex items-center gap-3">
                    <IconTile icon={generator ? MessageCircle : Link2} tone="dark" />
                    <div className="min-w-0">
                        <a
                            href={`/${link.code}`}
                            target="_blank"
                            rel="noreferrer"
                            className="block truncate font-bold hover:underline"
                        >
                            {shortUrl(link.code).replace(/^https?:\/\//, '')}
                        </a>
                        <p className="text-xs text-muted">
                            Dibuat {formatDateTime(link.created_at)}
                            {link.expires_at && ` · kedaluwarsa ${formatDateTime(link.expires_at)}`}
                        </p>
                    </div>
                </div>
            </td>
            <td className={`${table.td} max-w-64`}>
                {generator && <WhatsappBadge />}
                <p className="truncate text-muted" title={link.url}>
                    {link.url}
                </p>
            </td>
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
                    {link.status !== 'expired' && (
                        <button
                            type="button"
                            onClick={toggle}
                            disabled={busy}
                            className={iconButtonClass}
                            aria-label={toggleLabel}
                            title={link.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                        >
                            <Power aria-hidden className="size-4" />
                        </button>
                    )}
                    <Link
                        href={generator ? `/whatsapp-links/${generator.id}/edit` : `/links/${link.id}/edit`}
                        className={iconButtonClass}
                        aria-label={`Edit /${link.code}`}
                        title="Edit"
                    >
                        <Pencil aria-hidden className="size-4" />
                    </Link>
                    <button
                        type="button"
                        onClick={destroy}
                        disabled={busy}
                        className={`${iconButtonClass} text-red-600 hover:bg-red-50`}
                        aria-label={`Hapus /${link.code}`}
                        title="Hapus"
                    >
                        <Trash2 aria-hidden className="size-4" />
                    </button>
                </div>
            </td>
        </tr>
    );
}
