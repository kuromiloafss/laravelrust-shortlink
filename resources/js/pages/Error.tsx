import { TriangleAlert } from 'lucide-react';

import PublicMessage from '../components/PublicMessage';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

const titles: Record<number, string> = {
    403: 'Akses ditolak',
    404: 'Halaman tidak ditemukan',
    419: 'Sesi berakhir',
    429: 'Terlalu banyak permintaan',
    500: 'Terjadi kesalahan',
    503: 'Layanan sedang tidak tersedia',
};

const messages: Record<number, string> = {
    403: 'Anda tidak memiliki izin untuk membuka halaman ini.',
    404: 'Alamat yang Anda buka tidak ada atau sudah dipindahkan.',
    419: 'Sesi Anda sudah berakhir. Muat ulang halaman lalu coba lagi.',
    429: 'Tunggu sebentar sebelum mencoba lagi.',
    500: 'Ada masalah di server kami. Silakan coba beberapa saat lagi.',
    503: 'Kami sedang melakukan perbaikan. Silakan kembali sebentar lagi.',
};

export default function Error({ error }: Props) {
    return (
        <PublicMessage
            icon={TriangleAlert}
            eyebrow={`Kode ${error.status}`}
            title={titles[error.status] ?? 'Terjadi kesalahan'}
            message={messages[error.status] ?? error.message}
        />
    );
}
