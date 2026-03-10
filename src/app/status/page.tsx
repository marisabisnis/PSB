'use client';

import { useState } from 'react';

export default function CekStatus() {
    const [query, setQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    // B-13 FIX: Proper typed result instead of any
    interface StatusResult {
        noDaftar: string; namaPendaftar: string; jalurPilihan: string;
        gelombang: string; statusUtama: string; catatan: string;
        timestamp: string; tglUpdate: string; jumlahDokumen: number;
        dokumenBelum: number; color: string; bg: string; icon: string;
    }
    const [result, setResult] = useState<StatusResult | null>(null);
    // P-12 FIX: Inline error pengganti alert()
    const [errorMsg, setErrorMsg] = useState('');

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query) return;

        setIsSearching(true);
        setResult(null);
        setErrorMsg('');
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL;
            if (!apiUrl) {
                setErrorMsg('API URL belum diatur. Hubungi administrator.');
                return;
            }
            const res = await fetch(`${apiUrl}?action=cekStatus&query=${encodeURIComponent(query.trim())}`);
            const json = await res.json();

            if (json.status === 200 && json.data && json.data.found) {
                const d = json.data;
                const statusColors: Record<string, { color: string; bg: string; icon: string }> = {
                    'Menunggu': { color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', icon: '⏳' },
                    'Verifikasi Dokumen': { color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20', icon: '🔍' },
                    'Diterima': { color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20', icon: '✅' },
                    'Ditolak': { color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20', icon: '❌' },
                    'Lulus Seleksi': { color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20', icon: '🎓' },
                };
                const sc = statusColors[d.status] || statusColors['Menunggu'];
                setResult({
                    noDaftar: d.no_daftar,
                    namaPendaftar: d.nama_sensor,
                    jalurPilihan: d.jalur || d.asal_sekolah || '-',
                    gelombang: d.gelombang,
                    statusUtama: d.status,
                    catatan: d.catatan_admin || '',
                    timestamp: d.timestamp || '',
                    tglUpdate: d.tgl_update || '',
                    jumlahDokumen: d.jumlah_dokumen || 0,
                    dokumenBelum: d.dokumen_belum || 0,
                    color: sc.color,
                    bg: sc.bg,
                    icon: sc.icon,
                });
            } else {
                setErrorMsg('Data tidak ditemukan. Pastikan Nomor Pendaftaran / NIK / NISN / No WA sudah benar.');
            }
        } catch (err) {
            console.error(err);
            setErrorMsg('Terjadi kesalahan jaringan. Silakan coba lagi.');
        } finally {
            setIsSearching(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
                        Cek Status Pendaftaran
                    </h1>
                    <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
                        Masukkan Nomor Pendaftaran, NIK, NISN, atau No WhatsApp.
                    </p>
                </div>

                <form onSubmit={handleSearch} className="mb-8">
                    <div className="flex glass rounded-2xl p-2 shadow-lg border-emerald-500/20 focus-within:ring-2 focus-within:ring-emerald-500 transition-all">
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="flex-grow bg-transparent border-0 px-4 py-3 focus:ring-0 text-slate-900 dark:text-white text-lg"
                            placeholder="Cth: PSB-SEKOLAH-2025G1-0001 atau NIK..."
                            required
                        />
                        <button
                            type="submit"
                            disabled={isSearching}
                            className="bg-emerald-600 text-white rounded-xl px-6 py-3 font-semibold hover:bg-emerald-500 disabled:opacity-50 transition-colors flex items-center justify-center min-w-[120px]"
                        >
                            {isSearching ? <span className="animate-pulse">Mencari...</span> : 'Cari Data'}
                        </button>
                    </div>
                </form>

                {/* P-12 FIX: Inline error pengganti alert() */}
                {errorMsg && (
                    <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl flex items-start gap-3">
                        <span className="text-xl flex-shrink-0">⚠️</span>
                        <p className="text-red-700 dark:text-red-300 text-sm font-medium">{errorMsg}</p>
                    </div>
                )}

                {result && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="glass p-8 rounded-3xl shadow-xl overflow-hidden relative">
                            <div className={`absolute top-0 right-0 left-0 h-2 ${result.bg.split(' ')[0]}`}></div>

                            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">{result.namaPendaftar}</h2>
                            <p className="text-slate-500 dark:text-slate-400 font-mono mb-6">{result.noDaftar} • {result.jalurPilihan}</p>

                            <div className={`p-4 rounded-xl border mb-6 ${result.bg} ${result.color.replace('text-', 'border-').replace('dark:text-', 'dark:border-')}`}>
                                <p className="text-sm font-semibold opacity-80 uppercase tracking-wider mb-1">Status Pendaftaran</p>
                                <p className={`text-2xl font-bold ${result.color}`}>{result.icon} {result.statusUtama}</p>
                            </div>

                            {/* Info Detail */}
                            <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                                {result.gelombang && (
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400">Gelombang</span>
                                        <p className="font-semibold text-slate-800 dark:text-slate-200">{result.gelombang}</p>
                                    </div>
                                )}
                                {result.timestamp && (
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400">Waktu Daftar</span>
                                        <p className="font-semibold text-slate-800 dark:text-slate-200">{result.timestamp}</p>
                                    </div>
                                )}
                                {result.jumlahDokumen > 0 && (
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400">Dokumen</span>
                                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                                            {result.jumlahDokumen} file
                                            {result.dokumenBelum > 0 && <span className="text-amber-600 ml-1">({result.dokumenBelum} belum ada)</span>}
                                        </p>
                                    </div>
                                )}
                                {result.tglUpdate && (
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400">Terakhir Diupdate</span>
                                        <p className="font-semibold text-slate-800 dark:text-slate-200">{result.tglUpdate}</p>
                                    </div>
                                )}
                            </div>

                            {/* Catatan Admin */}
                            {result.catatan && (
                                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 mb-4">
                                    <p className="text-sm font-semibold text-amber-800 dark:text-amber-300 mb-1">📋 Catatan dari Sekolah:</p>
                                    <p className="text-sm text-amber-700 dark:text-amber-400">{result.catatan}</p>
                                </div>
                            )}

                            {/* Status: Diterima */}
                            {result.statusUtama === 'Diterima' && (
                                <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl p-6 text-center border border-emerald-200 dark:border-emerald-800">
                                    <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-800/50 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">
                                        🎉
                                    </div>
                                    <h3 className="font-bold text-slate-800 dark:text-white mb-2">Selamat! Anda Diterima!</h3>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">Silakan hubungi sekolah untuk informasi daftar ulang dan persiapan selanjutnya.</p>
                                </div>
                            )}

                            {/* Status: Ditolak */}
                            {result.statusUtama === 'Ditolak' && (
                                <div className="bg-red-50 dark:bg-red-900/20 rounded-2xl p-6 text-center border border-red-200 dark:border-red-800">
                                    <p className="text-sm text-slate-600 dark:text-slate-400">Kami mohon maaf. Silakan hubungi sekolah jika ada pertanyaan.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
