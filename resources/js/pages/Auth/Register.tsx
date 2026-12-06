import { Form, Link } from '@inertiajs/react';

import { Field, inputClass, primaryButtonClass, Spinner } from '../../components/ui';
import GuestLayout from '../../layouts/GuestLayout';

export default function Register() {
    return (
        <GuestLayout title="Buat akun" description="Daftar gratis dan mulai membuat shortlink.">
            <Form
                action="/register"
                method="post"
                resetOnError={['password', 'password_confirmation']}
                className="flex flex-col gap-4"
            >
                {({ errors, processing }) => (
                    <>
                        <Field label="Nama" htmlFor="name" error={errors.name}>
                            <input
                                id="name"
                                name="name"
                                autoComplete="name"
                                autoFocus
                                required
                                aria-invalid={Boolean(errors.name)}
                                className={inputClass}
                            />
                        </Field>

                        <Field label="Email" htmlFor="email" error={errors.email}>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                aria-invalid={Boolean(errors.email)}
                                className={inputClass}
                            />
                        </Field>

                        <Field label="Kata sandi" htmlFor="password" error={errors.password} hint="Minimal 8 karakter.">
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                required
                                aria-invalid={Boolean(errors.password)}
                                className={inputClass}
                            />
                        </Field>

                        <Field label="Ulangi kata sandi" htmlFor="password_confirmation">
                            <input
                                id="password_confirmation"
                                name="password_confirmation"
                                type="password"
                                autoComplete="new-password"
                                required
                                className={inputClass}
                            />
                        </Field>

                        <button type="submit" disabled={processing} className={`${primaryButtonClass} w-full`}>
                            {processing && <Spinner />}
                            {processing ? 'Memproses...' : 'Daftar'}
                        </button>

                        <p className="text-center text-sm text-muted">
                            Sudah punya akun?{' '}
                            <Link href="/login" className="font-bold text-ink underline-offset-4 hover:underline">
                                Masuk
                            </Link>
                        </p>
                    </>
                )}
            </Form>
        </GuestLayout>
    );
}
