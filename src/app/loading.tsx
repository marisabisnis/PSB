export default function Loading() {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center">
            <div className="relative">
                <div className="w-16 h-16 border-4 border-emerald-200 dark:border-emerald-800 rounded-full animate-spin border-t-emerald-600"></div>
            </div>
            <p className="mt-6 text-slate-500 dark:text-slate-400 font-medium animate-pulse">Memuat halaman...</p>
        </div>
    );
}
