import { Head, Link, usePage } from '@inertiajs/react';
import { ChevronDown, LayoutDashboard, Link2, LogOut, type LucideIcon, MessageCircle } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import FlashToast from '../components/FlashToast';
import { Logo } from '../components/ui';
import type { AuthUser } from '../types';

type NavItem = { label: string; href: string; icon: LucideIcon };

const navigation: NavItem[] = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Link Saya', href: '/links', icon: Link2 },
    { label: 'WhatsApp', href: '/whatsapp-links', icon: MessageCircle },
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
    const user = props.auth.user;
    const isActive = (item: NavItem) => url.startsWith(item.href);

    return (
        <div className="min-h-screen bg-white font-app text-ink lg:bg-canvas lg:p-4">
            <Head title={title} />

            <div className="flex min-h-screen lg:min-h-[calc(100vh-2rem)] lg:rounded-frame lg:bg-frame lg:p-3">
                <aside className="hidden w-20 shrink-0 flex-col items-center gap-8 py-4 lg:flex">
                    <Link href="/dashboard" aria-label={`${props.name}: Dashboard`}>
                        <Logo />
                    </Link>

                    <nav aria-label="Menu utama" className="flex flex-1 flex-col items-center gap-2">
                        {navigation.map((item) => (
                            <SidebarLink key={item.href} item={item} active={isActive(item)} />
                        ))}
                    </nav>

                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        aria-label="Keluar"
                        className="group relative grid size-11 place-items-center rounded-2xl text-white/50 hover:bg-white/10 hover:text-white"
                    >
                        <LogOut aria-hidden className="size-5" />
                        <Tooltip label="Keluar" />
                    </Link>
                </aside>

                <div className="flex min-w-0 flex-1 flex-col bg-white px-4 pt-5 pb-28 sm:px-6 lg:rounded-panel lg:px-8 lg:pt-7 lg:pb-8">
                    <header className="mb-6 flex flex-wrap items-center gap-3">
                        <Link href="/dashboard" aria-label="Dashboard" className="lg:hidden">
                            <Logo />
                        </Link>
                        <h1 className="min-w-0 flex-1 truncate text-2xl font-extrabold tracking-tight sm:text-3xl">
                            {title}
                        </h1>
                        <div className="flex items-center gap-2">
                            {actions}
                            {user && <ProfileMenu user={user} />}
                        </div>
                    </header>

                    <main className="min-w-0 flex-1">{children}</main>
                </div>
            </div>

            <nav
                aria-label="Menu utama"
                className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-full bg-frame p-2 shadow-lg lg:hidden"
            >
                {navigation.map((item) => {
                    const active = isActive(item);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? 'page' : undefined}
                            className={`flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] font-semibold ${
                                active ? 'bg-white text-ink' : 'text-white/60'
                            }`}
                        >
                            <item.icon aria-hidden className="size-5" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <FlashToast />
        </div>
    );
}

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
    return (
        <Link
            href={item.href}
            aria-label={item.label}
            aria-current={active ? 'page' : undefined}
            className={`group relative grid size-11 place-items-center rounded-2xl ${
                active ? 'bg-white/10 text-white' : 'text-white/50 hover:bg-white/10 hover:text-white'
            }`}
        >
            {active && <span aria-hidden className="absolute top-2 bottom-2 -left-4.5 w-1 rounded-full bg-white" />}
            <item.icon aria-hidden className="size-5" />
            <Tooltip label={item.label} />
        </Link>
    );
}

function Tooltip({ label }: { label: string }) {
    return (
        <span
            aria-hidden
            className="pointer-events-none absolute left-full z-50 ml-3 rounded-full bg-white px-3 py-1 text-xs font-semibold whitespace-nowrap text-ink opacity-0 shadow-md transition group-hover:opacity-100 group-focus-visible:opacity-100"
        >
            {label}
        </span>
    );
}

function ProfileMenu({ user }: { user: AuthUser }) {
    const [open, setOpen] = useState(false);
    const container = useRef<HTMLDivElement>(null);
    const initials = user.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');

    useEffect(() => {
        if (!open) {
            return;
        }

        const close = (event: MouseEvent | KeyboardEvent) => {
            if (
                event instanceof KeyboardEvent
                    ? event.key === 'Escape'
                    : !container.current?.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', close);
        document.addEventListener('keydown', close);

        return () => {
            document.removeEventListener('mousedown', close);
            document.removeEventListener('keydown', close);
        };
    }, [open]);

    return (
        <div ref={container} className="relative">
            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={`Menu akun ${user.name}`}
                className="flex items-center gap-2 rounded-full bg-field py-1 pr-3 pl-1 text-sm font-semibold hover:bg-line"
            >
                <span aria-hidden className="grid size-8 place-items-center rounded-full bg-cream text-xs font-bold">
                    {initials}
                </span>
                <span className="hidden max-w-32 truncate sm:inline">{user.name}</span>
                <ChevronDown aria-hidden className={`size-4 text-muted transition ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute right-0 z-50 mt-2 w-60 rounded-3xl border border-line bg-white p-2 shadow-xl"
                >
                    <div className="px-3 py-2">
                        <p className="truncate text-sm font-bold">{user.name}</p>
                        <p className="truncate text-xs text-muted">{user.email}</p>
                    </div>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        role="menuitem"
                        className="flex w-full items-center gap-2 rounded-2xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                        <LogOut aria-hidden className="size-4" />
                        Keluar
                    </Link>
                </div>
            )}
        </div>
    );
}
