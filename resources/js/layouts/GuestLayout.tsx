import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import FlashToast from '../components/FlashToast';
import { Logo } from '../components/ui';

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
        <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12 font-app text-ink">
            <Head title={title} />

            <div className="w-full max-w-md rounded-panel bg-white p-7 shadow-sm sm:p-10">
                <Link href="/" className="mb-8 flex items-center gap-3 text-lg font-extrabold tracking-tight">
                    <Logo />
                    {props.name}
                </Link>

                <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
                <p className="mt-1 mb-7 text-sm text-muted">{description}</p>
                {children}
            </div>

            <FlashToast />
        </div>
    );
}
