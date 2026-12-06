import { Head, Link, usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

import FlashToast from '../components/FlashToast';

const navigation = [
    { label: 'Dashboard', href: '/dashboard', icon: '▦' },
    { label: 'Shortlink', href: '/links', icon: '🔗' },
];

export default function AppLayout({
    title,
    actions,
    children,
}: {
    title: string;
    actions?: ReactNode;
    children: ReactNode;
}) {
    const { props, url } = usePage();
    const [open, setOpen] = useState(false);
    const user = props.auth.user;

    const sidebar = (
        <div className="flex h-full flex-col">
            <Link href="/dashboard" className="flex items-center gap-2 px-5 py-5 text-lg font-semibold text-slate-900">
                <span className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-sm text-white">R</span>
                {props.name}
            </Link>

            <nav className="flex flex-1 flex-col gap-1 px-3">
                {navigation.map((item) => {
                    const active = url.startsWith(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                                active
                                    ? 'bg-indigo-50 text-indigo-700'
                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                            }`}
                        >
                            <span aria-hidden className="w-5 text-center">
                                {item.icon}
                            </span>
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            {user && (
                <div className="border-t border-slate-200 p-4">
                    <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                    >
                        Keluar
                    </Link>
                </div>
            )}
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <Head title={title} />

            <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white lg:block">
                {sidebar}
            </aside>

            {open && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <button
                        type="button"
                        aria-label="Tutup menu"
                        className="absolute inset-0 bg-slate-900/40"
                        onClick={() => setOpen(false)}
                    />
                    <aside className="absolute inset-y-0 left-0 w-64 bg-white shadow-xl">{sidebar}</aside>
                </div>
            )}

            <div className="lg:pl-64">
                <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
                        aria-label="Buka menu"
                    >
                        ☰
                    </button>
                    <h1 className="flex-1 truncate text-lg font-semibold">{title}</h1>
                    {actions}
                </header>

                <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">{children}</main>
            </div>

            <FlashToast />
        </div>
    );
}
