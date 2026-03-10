'use client';

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
            <div className="glass p-10 rounded-3xl max-w-md w-full text-center shadow-2xl">
                <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                    <span className="text-5xl">⚠️</span>
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">Terjadi Kesalahan</h1>
                <p className="text-slate-500 dark:text-slate-400 mb-6">
                    Mohon maaf, terjadi kesalahan saat memuat halaman ini. Silakan coba lagi.
                </p>
                {error?.message && (
                    <p className="text-xs text-slate-400 mb-4 font-mono bg-slate-100 dark:bg-slate-800 p-3 rounded-xl break-all">
                        {error.message}
                    </p>
                )}
                <button
                    onClick={reset}
                    className="inline-flex items-center px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl shadow-lg transition-all hover:-translate-y-0.5"
                >
                    🔄 Coba Lagi
                </button>
            </div>
        </div>
    );
}
