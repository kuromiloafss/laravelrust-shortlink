import { Form, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import { Card, primaryButtonClass, secondaryButtonClass, Spinner } from '../../components/ui';
import WhatsappFields from '../../components/WhatsappFields';
import AppLayout from '../../layouts/AppLayout';
import { shortUrl } from '../../lib/format';
import type { WhatsappLink } from '../../types';

export default function Edit({ whatsapp_link: whatsappLink }: { whatsapp_link: WhatsappLink }) {
    return (
        <AppLayout
            title="Edit Link WhatsApp"
            actions={
                <Link href={`/whatsapp-links/${whatsappLink.id}`} className={secondaryButtonClass}>
                    <ArrowLeft aria-hidden className="size-4" />
                    <span className="hidden sm:inline">Kembali</span>
                </Link>
            }
        >
            <Card>
                <p className="mb-5 text-sm text-muted">
                    Shortlink <span className="font-semibold text-ink">{shortUrl(whatsappLink.link.code)}</span> dan QR
                    code tetap sama; hanya tujuan WhatsApp-nya yang berubah.
                </p>

                <Form action={`/whatsapp-links/${whatsappLink.id}`} method="put" className="flex flex-col gap-5">
                    {({ errors, processing }) => (
                        <>
                            <WhatsappFields
                                errors={errors}
                                defaults={{
                                    name: whatsappLink.name,
                                    country_code: whatsappLink.country_code,
                                    phone: whatsappLink.local_phone,
                                    message: whatsappLink.message,
                                }}
                            />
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
        </AppLayout>
    );
}
