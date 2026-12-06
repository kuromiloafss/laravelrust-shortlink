import { Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { renderSVG } from 'uqr';

import { secondaryButtonClass } from './ui';

const EXPORT_SIZE = 1024;

export default function QrCode({ value, filename }: { value: string; filename: string }) {
    const [failed, setFailed] = useState(false);
    const src = useMemo(
        () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderSVG(value, { ecc: 'M', border: 2 }))}`,
        [value],
    );

    const download = () => {
        const image = new Image();

        image.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = EXPORT_SIZE;
            canvas.height = EXPORT_SIZE;

            const context = canvas.getContext('2d');

            if (!context) {
                setFailed(true);
                return;
            }

            context.imageSmoothingEnabled = false;
            context.drawImage(image, 0, 0, EXPORT_SIZE, EXPORT_SIZE);

            const anchor = document.createElement('a');
            anchor.href = canvas.toDataURL('image/png');
            anchor.download = `${filename}.png`;
            anchor.click();
        };
        image.onerror = () => setFailed(true);
        image.src = src;
    };

    return (
        <div className="flex flex-col items-center gap-4">
            <img
                src={src}
                alt={`QR code untuk ${value}`}
                className="aspect-square w-full max-w-60 rounded-2xl bg-white p-2 [image-rendering:pixelated]"
            />
            <button type="button" onClick={download} className={secondaryButtonClass}>
                <Download aria-hidden className="size-4" />
                Unduh QR (PNG)
            </button>
            {failed && <p className="text-sm text-red-600">Gagal membuat file gambar. Coba lagi.</p>}
        </div>
    );
}
