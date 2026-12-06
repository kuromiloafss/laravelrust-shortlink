import { Form, Link } from '@inertiajs/react';

import { CopyButton, Field, inputClass, primaryButtonClass, Spinner, StatusBadge } from '../../components/ui';
import AppLayout from '../../layouts/AppLayout';
import { formatNumber, shortUrl, toLocalInput, toTimestamp } from '../../lib/format';
import type { ShortLink } from '../../types';

export default function Edit({ link }: { link: ShortLink }) {
    return (
        <AppLayout
            title={`Edit /${link.code}`}
            actions={
                <Link href="/links" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                    ← Kembali
                </Link>
            }
        >
            <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-indigo-600">{shortUrl(link.code)}</p>
                    <p className="text-sm text-slate-500">
                        {formatNumber(link.clicks)} klik · alias tidak dapat diubah
                    </p>
                </div>
                <StatusBadge status={link.status} />
                <CopyButton text={shortUrl(link.code)} />
            </div>

            <Form
                action={`/links/${link.id}`}
                method="put"
                options={{ preserveScroll: true }}
                transform={(data) => ({
                    ...data,
                    is_active: data.is_active === '1',
                    expires_at: toTimestamp(data.expires_at),
                })}
                className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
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

                        <label className="flex items-center gap-2 text-sm text-slate-700">
                            <input
                                type="checkbox"
                                name="is_active"
                                value="1"
                                defaultChecked={link.is_active}
                                className="rounded border-slate-300"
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
        </AppLayout>
    );
}
