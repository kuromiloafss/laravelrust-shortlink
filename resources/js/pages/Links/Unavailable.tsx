import { Head, Link } from '@inertiajs/react';

export default function Unavailable({ title, message }: { title: string; message: string }) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-slate-900">
            <Head title={title} />

            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-amber-50 text-2xl">🔗</div>
                <h1 className="text-xl font-semibold">{title}</h1>
                <p className="mt-2 text-sm text-slate-500">{message}</p>
                <Link href="/" className="mt-6 inline-block text-sm font-medium text-indigo-600 hover:underline">
                    Ke beranda
                </Link>
            </div>
        </div>
    );
}
