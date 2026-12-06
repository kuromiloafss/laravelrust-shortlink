import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import FlashToast from '../components/FlashToast';

export default function GuestLayout({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: ReactNode;
}) {
    const { props } = usePage();

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 text-slate-900">
            <Head title={title} />

            <Link href="/" className="mb-8 flex items-center gap-2 text-lg font-semibold">
                <span className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-sm text-white">R</span>
                {props.name}
            </Link>

            <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <h1 className="text-xl font-semibold">{title}</h1>
                <p className="mt-1 mb-6 text-sm text-slate-500">{description}</p>
                {children}
            </div>

            <FlashToast />
        </div>
    );
}
