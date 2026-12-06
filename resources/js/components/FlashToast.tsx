import { usePage } from '@inertiajs/react';
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';

type Toast = { kind: 'success' | 'error'; message: string };

export default function FlashToast() {
    const { flash } = usePage();
    const [toast, setToast] = useState<Toast | null>(null);

    useEffect(() => {
        if (typeof flash.success === 'string') {
            setToast({ kind: 'success', message: flash.success });
        } else if (typeof flash.error === 'string') {
            setToast({ kind: 'error', message: flash.error });
        }
    }, [flash]);

    useEffect(() => {
        if (!toast) {
            return;
        }

        const timer = setTimeout(() => setToast(null), 4000);

        return () => clearTimeout(timer);
    }, [toast]);

    if (!toast) {
        return null;
    }

    const Icon = toast.kind === 'success' ? CircleCheck : CircleAlert;

    return (
        <div
            role="status"
            className="fixed right-4 bottom-24 z-50 flex max-w-sm items-center gap-3 rounded-full bg-ink py-2.5 pr-3 pl-4 font-app text-sm text-white shadow-lg lg:bottom-6"
        >
            <Icon
                aria-hidden
                className={`size-5 shrink-0 ${toast.kind === 'success' ? 'text-emerald-400' : 'text-red-400'}`}
            />
            <span className="flex-1">{toast.message}</span>
            <button
                type="button"
                onClick={() => setToast(null)}
                className="grid size-7 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
                aria-label="Tutup notifikasi"
            >
                <X aria-hidden className="size-4" />
            </button>
        </div>
    );
}
