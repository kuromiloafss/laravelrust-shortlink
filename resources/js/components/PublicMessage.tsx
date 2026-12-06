import { Head, Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { Logo, primaryButtonClass } from './ui';

export default function PublicMessage({
    icon: Icon,
    eyebrow,
    title,
    message,
}: {
    icon: LucideIcon;
    eyebrow?: ReactNode;
    title: string;
    message: string;
}) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12 font-app text-ink">
            <Head title={title} />

            <div className="w-full max-w-md rounded-panel bg-white p-8 text-center shadow-sm sm:p-10">
                <div className="mx-auto mb-6 w-fit">
                    <Logo size="lg" />
                </div>
                <span className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-butter">
                    <Icon aria-hidden className="size-6" />
                </span>
                {eyebrow && <p className="mb-1 text-sm font-semibold text-muted">{eyebrow}</p>}
                <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
                <p className="mt-2 text-sm text-muted">{message}</p>
                <Link href="/" className={`${primaryButtonClass} mt-8`}>
                    Ke beranda
                </Link>
            </div>
        </div>
    );
}
