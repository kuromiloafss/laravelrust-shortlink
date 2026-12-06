import { Form, Link } from '@inertiajs/react';

import { Field, inputClass, primaryButtonClass, Spinner } from '../../components/ui';
import GuestLayout from '../../layouts/GuestLayout';

export default function Login() {
    return (
        <GuestLayout title="Masuk" description="Masuk untuk mengelola shortlink Anda.">
            <Form action="/login" method="post" resetOnError={['password']} className="flex flex-col gap-4">
                {({ errors, processing }) => (
                    <>
                        <Field label="Email" htmlFor="email" error={errors.email}>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                autoFocus
                                required
                                aria-invalid={Boolean(errors.email)}
                                className={inputClass}
                            />
                        </Field>

                        <Field label="Kata sandi" htmlFor="password" error={errors.password}>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                aria-invalid={Boolean(errors.password)}
                                className={inputClass}
                            />
                        </Field>

                        <label className="flex items-center gap-2 text-sm text-slate-600">
                            <input type="checkbox" name="remember" value="1" className="rounded border-slate-300" />
                            Ingat saya
                        </label>

                        <button type="submit" disabled={processing} className={primaryButtonClass}>
                            {processing && <Spinner />}
                            {processing ? 'Memproses...' : 'Masuk'}
                        </button>

                        <p className="text-center text-sm text-slate-500">
                            Belum punya akun?{' '}
                            <Link href="/register" className="font-medium text-indigo-600 hover:underline">
                                Daftar
                            </Link>
                        </p>
                    </>
                )}
            </Form>
        </GuestLayout>
    );
}
