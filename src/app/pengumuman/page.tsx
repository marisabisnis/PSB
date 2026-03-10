import Link from 'next/link';
import { getPublicConfig } from '@/lib/api';
import type { Metadata } from 'next';

// P-11 FIX: SEO Metadata per halaman
export const metadata: Metadata = {
    title: 'Pengumuman — PSB Pro',
    description: 'Pusat informasi resmi kelulusan dan berita terbaru seputar penerimaan siswa baru.',
};

interface PengumumanItem {
    id: number;
    title: string;
    date: string;
    content: string;
    link: string;
}

// B-8 FIX: Fetch pengumuman dari API backend
async function getPengumuman(): Promise<PengumumanItem[]> {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return [];
    try {
        const res = await fetch(`${apiUrl}?action=getPengumuman`, { next: { revalidate: 60 } });
        const json = await res.json();
        if (json.status === 200 && Array.isArray(json.data)) {
            return json.data;
        }
        return [];
    } catch {
        return [];
    }
}

// Fallback data jika sheet PENGUMUMAN belum dibuat
const defaultPengumuman: PengumumanItem[] = [
    {
        id: 1,
        title: 'Informasi Pendaftaran',
        date: 'Terbaru',
        content: 'Silakan pantau halaman ini untuk mendapatkan informasi terbaru seputar pengumuman hasil seleksi.',
        link: '#'
    },
];

export default async function Pengumuman() {
    const config = await getPublicConfig();
    const schoolName = config?.namaSekolah || 'Sekolah';

    // B-8 FIX: Ambil data dari API, fallback ke default jika kosong
    let pengumumanDatas = await getPengumuman();
    if (pengumumanDatas.length === 0) {
        pengumumanDatas = defaultPengumuman;
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
                        Papan Pengumuman
                    </h1>
                    <div className="w-24 h-1.5 bg-emerald-500 mx-auto rounded-full mt-6"></div>
                    <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
                        Pusat informasi resmi kelulusan dan berita terbaru seputar PSB {schoolName}.
                    </p>
                </div>

                <div className="space-y-6">
                    {pengumumanDatas.map((item) => (
                        <div key={item.id} className="glass p-6 sm:p-8 rounded-3xl shadow-md hover:shadow-xl transition-shadow border-l-4 border-l-emerald-500">
                            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-2">
                                <h2 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-white">{item.title}</h2>
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 whitespace-nowrap">
                                    {item.date}
                                </span>
                            </div>
                            <p className="text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
                                {item.content}
                            </p>
                            {item.link && item.link !== '#' && (
                                <Link
                                    href={item.link}
                                    className="inline-flex items-center text-emerald-600 dark:text-emerald-400 font-semibold hover:text-emerald-500 transition-colors"
                                >
                                    Baca Selengkapnya
                                    <svg className="ml-2 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                    </svg>
                                </Link>
                            )}
                        </div>
                    ))}
                </div>

                {pengumumanDatas === defaultPengumuman && (
                    <div className="mt-8 text-center">
                        <p className="text-sm text-slate-400 dark:text-slate-500">
                            💡 Admin: Buat sheet &quot;PENGUMUMAN&quot; dengan kolom: judul, tanggal, isi, link — untuk menampilkan pengumuman di sini.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
