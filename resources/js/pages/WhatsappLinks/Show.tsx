import { Link } from '@inertiajs/react';
import { ArrowLeft, ExternalLink, Info, Pencil } from 'lucide-react';

import QrCode from '../../components/QrCode';
import { Card, CopyButton, secondaryButtonClass, StatusBadge } from '../../components/ui';
import { MessagePreview } from '../../components/WhatsappFields';
import AppLayout from '../../layouts/AppLayout';
import { formatDateTime, formatNumber, shortUrl } from '../../lib/format';
import type { WhatsappLink } from '../../types';

export default function Show({ whatsapp_link: whatsappLink }: { whatsapp_link: WhatsappLink }) {
    const { link } = whatsappLink;
    const short = shortUrl(link.code);

    return (
        <AppLayout
            title={whatsappLink.name ?? 'Link WhatsApp'}
            actions={
                <>
                    <Link href="/whatsapp-links" className={secondaryButtonClass} aria-label="Kembali ke daftar">
                        <ArrowLeft aria-hidden className="size-4" />
                        <span className="hidden sm:inline">Kembali</span>
                    </Link>
                    <Link href={`/whatsapp-links/${whatsappLink.id}/edit`} className={secondaryButtonClass}>
                        <Pencil aria-hidden className="size-4" />
                        <span className="hidden sm:inline">Edit</span>
                    </Link>
                </>
            }
        >
            <div className="grid gap-4 lg:grid-cols-3">
                <section className="flex flex-col items-center gap-4 rounded-3xl bg-sky p-6">
                    <h2 className="self-start text-lg font-bold">QR code</h2>
                    <QrCode value={short} filename={`qr-${link.code}`} />
                    <p className="text-center text-xs text-muted">
                        QR berisi shortlink, jadi klik tetap tercatat dan nomor bisa diganti tanpa mencetak ulang.
                    </p>
                </section>

                <div className="flex flex-col gap-4 lg:col-span-2">
                    <Card>
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <p className="text-4xl font-extrabold tracking-tight tabular-nums">
                                    {formatNumber(link.clicks)}
                                </p>
                                <p className="mt-1 text-sm text-muted">Klik ke WhatsApp</p>
                            </div>
                            <StatusBadge status={link.status} />
                        </div>

                        <dl className="mt-6 grid gap-4 text-sm">
                            <CopyRow label="Shortlink" value={short} />
                            <CopyRow label="Link WhatsApp" value={whatsappLink.whatsapp_url} />
                            <div>
                                <dt className="text-xs font-medium text-muted">Nomor</dt>
                                <dd className="mt-1 font-semibold tabular-nums">+{whatsappLink.phone}</dd>
                            </div>
                            <div>
                                <dt className="text-xs font-medium text-muted">Dibuat</dt>
                                <dd className="mt-1 font-semibold">{formatDateTime(whatsappLink.created_at)}</dd>
                            </div>
                        </dl>

                        <a
                            href={whatsappLink.whatsapp_url}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#25d366] px-5 py-2.5 text-sm font-bold text-ink hover:bg-[#20bd5a]"
                        >
                            <ExternalLink aria-hidden className="size-4" />
                            Coba buka WhatsApp
                        </a>
                    </Card>

                    <MessagePreview phone={`+${whatsappLink.phone}`} message={whatsappLink.message} />

                    <p className="flex gap-2 rounded-2xl bg-field px-4 py-3 text-sm text-muted">
                        <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
                        Jumlah klik menghitung pengunjung yang diarahkan ke WhatsApp, bukan pesan yang terkirim.
                        Pengunjung tetap harus menekan tombol kirim sendiri.
                    </p>
                </div>
            </div>
        </AppLayout>
    );
}

function CopyRow({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className="text-xs font-medium text-muted">{label}</dt>
            <dd className="mt-1 flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate rounded-2xl bg-field px-3 py-2 font-semibold" title={value}>
                    {value}
                </span>
                <CopyButton text={value} compact />
            </dd>
        </div>
    );
}
