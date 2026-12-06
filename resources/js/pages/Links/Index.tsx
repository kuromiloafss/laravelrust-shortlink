import { Form, Link, router } from '@inertiajs/react';
import { useState } from 'react';

import {
    CopyButton,
    EmptyState,
    Field,
    inputClass,
    Pagination,
    primaryButtonClass,
    secondaryButtonClass,
    Spinner,
    StatusBadge,
} from '../../components/ui';
import AppLayout from '../../layouts/AppLayout';
import { formatDateTime, formatNumber, shortUrl, toTimestamp } from '../../lib/format';
import type { Paginator, ShortLink } from '../../types';

export default function Index({ links }: { links: Paginator<ShortLink> }) {
    return (
        <AppLayout title="Shortlink">
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <h2 className="font-semibold">Buat shortlink baru</h2>
                <p className="mb-4 text-sm text-slate-500">Tempel link panjang, dapatkan link pendek.</p>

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
                                        className={inputClass}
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
                                    className={inputClass}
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
                                    className={inputClass}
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

            <div className="mt-8 mb-3 flex items-baseline justify-between">
                <h2 className="font-semibold">Shortlink Anda</h2>
                {links.total > 0 && (
                    <span className="text-sm text-slate-500">
                        {links.from}–{links.to} dari {formatNumber(links.total)}
                    </span>
                )}
            </div>

            {links.data.length === 0 ? (
                <EmptyState title="Belum ada shortlink" description="Shortlink yang Anda buat akan muncul di sini." />
            ) : (
                <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
                    {links.data.map((link) => (
                        <LinkRow key={link.id} link={link} />
                    ))}
                </ul>
            )}

            <div className="mt-4">
                <Pagination links={links.links} />
            </div>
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

    const destroy = () => {
        if (!confirm(`Hapus shortlink /${link.code}? Tindakan ini tidak bisa dibatalkan.`)) {
            return;
        }

        visit(() => router.delete(`/links/${link.id}`, { preserveScroll: true, onFinish: () => setBusy(false) }));
    };

    return (
        <li className={`flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center ${busy ? 'opacity-60' : ''}`}>
            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                    <a
                        href={`/${link.code}`}
                        target="_blank"
                        rel="noreferrer"
                        className="truncate font-medium text-indigo-600 hover:underline"
                    >
                        {shortUrl(link.code).replace(/^https?:\/\//, '')}
                    </a>
                    <StatusBadge status={link.status} />
                </div>
                <p className="truncate text-sm text-slate-500">{link.url}</p>
                <p className="mt-1 text-xs text-slate-400">
                    {formatNumber(link.clicks)} klik · dibuat {formatDateTime(link.created_at)}
                    {link.expires_at && ` · kedaluwarsa ${formatDateTime(link.expires_at)}`}
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <CopyButton text={shortUrl(link.code)} />
                {link.status !== 'expired' && (
                    <button type="button" onClick={toggle} disabled={busy} className={secondaryButtonClass}>
                        {link.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                )}
                <Link href={`/links/${link.id}/edit`} className={secondaryButtonClass}>
                    Edit
                </Link>
                <button
                    type="button"
                    onClick={destroy}
                    disabled={busy}
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                >
                    Hapus
                </button>
            </div>
        </li>
    );
}
