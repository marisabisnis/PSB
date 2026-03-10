import Link from 'next/link';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
            <div className="glass p-10 rounded-3xl max-w-md w-full text-center shadow-2xl">
                <div className="w-24 h-24 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                    <span className="text-5xl">🔍</span>
                </div>
                <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-2">404</h1>
                <h2 className="text-xl font-bold text-slate-700 dark:text-slate-300 mb-4">Halaman Tidak Ditemukan</h2>
                <p className="text-slate-500 dark:text-slate-400 mb-8">
                    Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan.
                </p>
                <Link
                    href="/"
                    className="inline-flex items-center px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl shadow-lg transition-all hover:-translate-y-0.5"
                >
                    ← Kembali ke Beranda
                </Link>
            </div>
        </div>
    );
}
