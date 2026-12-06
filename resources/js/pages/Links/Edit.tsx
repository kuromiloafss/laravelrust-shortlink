import { Form, Link } from '@inertiajs/react';
import { ArrowLeft, Link2 } from 'lucide-react';

import {
    Card,
    checkboxClass,
    CopyButton,
    Field,
    IconTile,
    inputClass,
    primaryButtonClass,
    secondaryButtonClass,
    Spinner,
    StatusBadge,
} from '../../components/ui';
import AppLayout from '../../layouts/AppLayout';
import { formatNumber, shortUrl, toLocalInput, toTimestamp } from '../../lib/format';
import type { ShortLink } from '../../types';

export default function Edit({ link }: { link: ShortLink }) {
    return (
        <AppLayout
            title="Edit Link"
            actions={
                <Link href="/links" className={secondaryButtonClass}>
                    <ArrowLeft aria-hidden className="size-4" />
                    <span className="hidden sm:inline">Kembali</span>
                </Link>
            }
        >
            <div className="grid gap-4 lg:grid-cols-3">
                <section className="flex flex-col gap-6 rounded-3xl bg-sky p-6">
                    <div className="flex items-center gap-3">
                        <IconTile icon={Link2} tone="dark" />
                        <div className="min-w-0">
                            <p className="truncate font-bold">/{link.code}</p>
                            <p className="truncate text-xs text-muted">{shortUrl(link.code)}</p>
                        </div>
                    </div>

                    <div>
                        <p className="text-4xl font-extrabold tracking-tight tabular-nums">
                            {formatNumber(link.clicks)}
                        </p>
                        <p className="mt-1 text-sm text-muted">Total klik</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={link.status} />
                        <CopyButton text={shortUrl(link.code)} />
                    </div>

                    <p className="text-xs text-muted">
                        Alias tidak dapat diubah agar link yang sudah dibagikan tetap berfungsi.
                    </p>
                </section>

                <Card className="lg:col-span-2">
                    <Form
                        action={`/links/${link.id}`}
                        method="put"
                        options={{ preserveScroll: true }}
                        transform={(data) => ({
                            ...data,
                            is_active: data.is_active === '1',
                            expires_at: toTimestamp(data.expires_at),
                        })}
                        className="flex flex-col gap-5"
                    >
                        {({ errors, processing }) => (
                            <>
                                <Field label="URL tujuan" htmlFor="url" error={errors.url}>
                                    <input
                                        id="url"
                                        name="url"
                                        type="url"
                                        required
                                        defaultValue={link.url}
                                        aria-invalid={Boolean(errors.url)}
                                        className={inputClass}
                                    />
                                </Field>

                                <Field
                                    label="Kedaluwarsa"
                                    htmlFor="expires_at"
                                    error={errors.expires_at}
                                    hint="Kosongkan agar link tidak pernah kedaluwarsa."
                                >
                                    <input
                                        id="expires_at"
                                        name="expires_at"
                                        type="datetime-local"
                                        defaultValue={toLocalInput(link.expires_at)}
                                        aria-invalid={Boolean(errors.expires_at)}
                                        className={inputClass}
                                    />
                                </Field>

                                <label className="flex items-center gap-3 rounded-2xl bg-field px-4 py-3 text-sm font-medium">
                                    <input
                                        type="checkbox"
                                        name="is_active"
                                        value="1"
                                        defaultChecked={link.is_active}
                                        className={checkboxClass}
                                    />
                                    Link aktif (pengunjung dapat diarahkan)
                                </label>

                                <div>
                                    <button type="submit" disabled={processing} className={primaryButtonClass}>
                                        {processing && <Spinner />}
                                        {processing ? 'Menyimpan...' : 'Simpan perubahan'}
                                    </button>
                                </div>
                            </>
                        )}
                    </Form>
                </Card>
            </div>
        </AppLayout>
    );
}
