import { useState } from 'react';

import { Field, inputClass } from './ui';

const COUNTRY_CODES = [
    { code: '62', label: 'Indonesia' },
    { code: '60', label: 'Malaysia' },
    { code: '65', label: 'Singapura' },
    { code: '673', label: 'Brunei' },
    { code: '66', label: 'Thailand' },
    { code: '63', label: 'Filipina' },
    { code: '84', label: 'Vietnam' },
    { code: '966', label: 'Arab Saudi' },
    { code: '971', label: 'Uni Emirat Arab' },
    { code: '61', label: 'Australia' },
    { code: '1', label: 'Amerika Serikat / Kanada' },
    { code: '44', label: 'Inggris' },
];

type Defaults = {
    name?: string | null;
    country_code?: string;
    phone?: string;
    message?: string | null;
};

type Errors = Partial<Record<'name' | 'country_code' | 'phone' | 'message' | 'code', string>>;

export default function WhatsappFields({
    defaults = {},
    errors,
    withAlias = false,
    fieldClass = inputClass,
}: {
    defaults?: Defaults;
    errors: Errors;
    withAlias?: boolean;
    fieldClass?: string;
}) {
    const [countryCode, setCountryCode] = useState(defaults.country_code ?? '62');
    const [phone, setPhone] = useState(defaults.phone ?? '');
    const [message, setMessage] = useState(defaults.message ?? '');

    return (
        <div className="grid gap-5 lg:grid-cols-[1fr_18rem]">
            <div className="grid gap-4 sm:grid-cols-[9rem_1fr]">
                <Field label="Kode negara" htmlFor="country_code" error={errors.country_code}>
                    <input
                        id="country_code"
                        name="country_code"
                        list="country-codes"
                        inputMode="numeric"
                        required
                        defaultValue={countryCode}
                        onChange={(event) => setCountryCode(event.target.value)}
                        aria-invalid={Boolean(errors.country_code)}
                        className={fieldClass}
                    />
                    <datalist id="country-codes">
                        {COUNTRY_CODES.map((country) => (
                            <option key={country.code} value={country.code}>
                                {country.label}
                            </option>
                        ))}
                    </datalist>
                </Field>

                <Field
                    label="Nomor WhatsApp"
                    htmlFor="phone"
                    error={errors.phone}
                    hint="Boleh diawali 0, misalnya 0812-3456-7890."
                >
                    <input
                        id="phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        placeholder="0812 3456 7890"
                        defaultValue={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        aria-invalid={Boolean(errors.phone)}
                        className={fieldClass}
                    />
                </Field>

                <div className="sm:col-span-2">
                    <Field
                        label="Pesan otomatis (opsional)"
                        htmlFor="message"
                        error={errors.message}
                        hint={`${message.length}/1000 karakter. Pengunjung masih bisa mengubah pesan sebelum mengirim.`}
                    >
                        <textarea
                            id="message"
                            name="message"
                            rows={4}
                            maxLength={1000}
                            placeholder="Halo, saya ingin bertanya tentang produk Anda."
                            defaultValue={message}
                            onChange={(event) => setMessage(event.target.value)}
                            aria-invalid={Boolean(errors.message)}
                            className={`${fieldClass} resize-y`}
                        />
                    </Field>
                </div>

                <Field label="Nama / campaign (opsional)" htmlFor="name" error={errors.name}>
                    <input
                        id="name"
                        name="name"
                        maxLength={100}
                        placeholder="Promo Desember"
                        defaultValue={defaults.name ?? ''}
                        aria-invalid={Boolean(errors.name)}
                        className={fieldClass}
                    />
                </Field>

                {withAlias && (
                    <Field
                        label="Alias shortlink (opsional)"
                        htmlFor="code"
                        error={errors.code}
                        hint="Kosongkan untuk kode acak."
                    >
                        <input
                            id="code"
                            name="code"
                            placeholder="cs-toko"
                            aria-invalid={Boolean(errors.code)}
                            className={fieldClass}
                        />
                    </Field>
                )}
            </div>

            <MessagePreview phone={`+${countryCode} ${phone}`.trim()} message={message} />
        </div>
    );
}

export function MessagePreview({ phone, message }: { phone: string; message: string | null }) {
    return (
        <div className="flex flex-col gap-3 rounded-3xl bg-[#e7ddd3] p-4" aria-label="Pratinjau pesan WhatsApp">
            <p className="text-xs font-semibold text-ink/70">Pratinjau · ke {phone}</p>
            {message?.trim() ? (
                <p className="ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2 text-sm break-words whitespace-pre-wrap text-ink shadow-sm">
                    {message}
                </p>
            ) : (
                <p className="text-sm text-ink/60">Tanpa pesan otomatis: chat dibuka kosong.</p>
            )}
            <p className="mt-auto text-xs text-ink/60">Pesan baru terkirim setelah pengunjung menekan tombol kirim.</p>
        </div>
    );
}
