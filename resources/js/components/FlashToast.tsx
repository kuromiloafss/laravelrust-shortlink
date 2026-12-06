import { usePage } from '@inertiajs/react';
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

    const tone =
        toast.kind === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border-red-200 bg-red-50 text-red-800';

    return (
        <div
            role="status"
            className={`fixed right-4 bottom-4 z-50 flex max-w-sm items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg ${tone}`}
        >
            <span className="flex-1">{toast.message}</span>
            <button
                type="button"
                onClick={() => setToast(null)}
                className="opacity-60 hover:opacity-100"
                aria-label="Tutup"
            >
                ✕
            </button>
        </div>
    );
}
