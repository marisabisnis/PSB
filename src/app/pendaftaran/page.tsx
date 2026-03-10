'use client';

import { useState, useEffect } from 'react';
import { getPublicConfig, PublicData, FormFields as ApiFormFields, JenjangItem } from '@/lib/api';

// B-3 FIX: Gunakan FormFields dari api.ts, tidak perlu deklarasi ulang
type FormFields = ApiFormFields;

const defaultFields: FormFields = {
    isPaudTk: false, isPkbm: false, isPesantren: false, isSmk: false,
    multiJenjang: false, tampilNisn: true, tampilNilaiRata: true,
    tampilNik: true, tampilUsiaBulan: false, tampilHafalan: false,
    tampilGenderPesantren: false, tampilJurusan: false, tampilProgramPkbm: false,
    tampilStatusPekerjaan: false, tampilAlasanPutus: false,
    jalurList: [], jenjangList: [],
    labelNama: 'Nama Lengkap Calon Siswa', labelOrtu: 'Nama Orang Tua / Wali',
    labelSekolahAsal: 'Nama Sekolah Asal', emailOpsional: true, waNomor: true,
    modeSederhana: false, dokumen: {},
};

export default function Pendaftaran() {
    const [config, setConfig] = useState<PublicData | null>(null);
    const [fields, setFields] = useState<FormFields>(defaultFields);
    const [isLoadingConfig, setIsLoadingConfig] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [step, setStep] = useState(1);
    const [stepErrors, setStepErrors] = useState<string[]>([]);
    // P-12 FIX: Toast notification pengganti alert()
    const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const [formData, setFormData] = useState<Record<string, string>>({
        // Data Santri
        jenjang_dipilih: '',
        nama_lengkap: '',
        nik: '',
        nisn: '',
        tempat_lahir: '',
        tgl_lahir: '',
        jenis_kelamin: '',
        usia_bulan: '',
        asal_sekolah: '',
        jalur: '',
        nilai_rata: '',
        // Pesantren
        gender_pesantren: '',
        hafalan_quran: '',
        kemampuan_baca_quran: '',
        // SMK
        jurusan_pilihan_1: '',
        jurusan_pilihan_2: '',
        alasan_minat_jurusan: '',
        // PKBM
        program_pkbm: '',
        status_pekerjaan: '',
        alasan_putus_sekolah: '',
        // Data Wali
        nama_ayah: '',
        nik_ayah: '',
        no_hp_ayah: '',
        nama_ibu: '',
        nik_ibu: '',
        no_hp_ibu: '',
        no_kk: '',
        alamat: '',
        kota: '',
        provinsi: '',
        pekerjaan_ortu: '',
        no_wa: '',
        email: '',
    });

    // Fetch config awal
    useEffect(() => {
        const fetchConfig = async () => {
            const data = await getPublicConfig();
            if (data) {
                setConfig(data);
                if (data.fields) setFields(data.fields);
            }
            setIsLoadingConfig(false);
        };
        fetchConfig();
    }, []);

    // Re-fetch fields saat jenjang berubah
    useEffect(() => {
        if (!formData.jenjang_dipilih) return;
        const fetchFields = async () => {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL;
            if (!apiUrl) return;
            try {
                const res = await fetch(`${apiUrl}?action=getPublicData&jenjang=${encodeURIComponent(formData.jenjang_dipilih)}`, { cache: 'no-store' });
                const json = await res.json();
                if (json.status === 200 && json.data?.fields) {
                    setFields(json.data.fields);
                }
            } catch (e) { console.error('Fetch fields error:', e); }
        };
        fetchFields();
    }, [formData.jenjang_dipilih]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setStepErrors([]);
    };

    const handleRadioChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
        setStepErrors([]);
    };

    // === VALIDASI STEP ===
    const validateStep = (s: number): string[] => {
        const errs: string[] = [];
        if (s === 1) {
            if (!formData.jenjang_dipilih) errs.push('Pilih jenjang pendidikan');
            if (!formData.nama_lengkap.trim()) errs.push('Nama lengkap wajib diisi');
            if (fields.tampilNik && !formData.nik.trim()) errs.push('NIK wajib diisi');
            if (!formData.tempat_lahir.trim()) errs.push('Tempat lahir wajib diisi');
            if (!formData.tgl_lahir) errs.push('Tanggal lahir wajib diisi');
            if (!formData.jenis_kelamin) errs.push('Jenis kelamin wajib dipilih');
            if (!fields.isPaudTk && !fields.isPkbm && !formData.asal_sekolah.trim()) errs.push(`${fields.labelSekolahAsal} wajib diisi`);
            if (fields.isPaudTk && !formData.usia_bulan.trim()) errs.push('Usia (bulan) wajib diisi');
            // Jalur / program
            if (fields.isPkbm && !formData.program_pkbm) errs.push('Pilih program PKBM');
            else if (fields.isSmk && !formData.jurusan_pilihan_1) errs.push('Pilih jurusan');
            else if (fields.isPesantren && !formData.gender_pesantren) errs.push('Pilih kategori (Putra/Putri)');
            else if (!fields.isPkbm && !fields.isSmk && !fields.isPesantren && fields.jalurList.length > 1 && !formData.jalur) errs.push('Pilih jalur pendaftaran');
        }
        if (s === 2) {
            if (!formData.nama_ayah.trim()) errs.push('Nama ayah wajib diisi');
            if (!formData.nik_ayah.trim()) errs.push('NIK ayah wajib diisi');
            if (!formData.no_hp_ayah.trim()) errs.push('No HP ayah wajib diisi');
            if (!formData.nama_ibu.trim()) errs.push('Nama ibu wajib diisi');
            if (!formData.nik_ibu.trim()) errs.push('NIK ibu wajib diisi');
            if (!formData.no_kk.trim()) errs.push('Nomor KK wajib diisi');
            if (!formData.alamat.trim()) errs.push('Alamat wajib diisi');
        }
        return errs;
    };

    const nextStep = () => {
        const errs = validateStep(step);
        if (errs.length > 0) {
            setStepErrors(errs);
            return;
        }
        setStepErrors([]);
        setStep(prev => Math.min(prev + 1, 3));
    };

    const prevStep = () => { setStepErrors([]); setStep(prev => Math.max(prev - 1, 1)); };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // B-4 FIX: Tidak perlu validasi step 2 lagi (sudah divalidasi saat nextStep)
        setIsSubmitting(true);
        setToast(null);
        try {
            const payload: Record<string, string> = {
                action: 'submitPendaftaran',
                jenjang_dipilih: formData.jenjang_dipilih,
                nama_lengkap: formData.nama_lengkap,
                nik: formData.nik,
                nisn: formData.nisn,
                tempat_lahir: formData.tempat_lahir,
                tgl_lahir: formData.tgl_lahir,
                jenis_kelamin: formData.jenis_kelamin,
                usia_bulan: formData.usia_bulan,
                asal_sekolah: (fields.isPaudTk) ? '' : formData.asal_sekolah,
                jalur: formData.jalur || '',
                nilai_rata: formData.nilai_rata,
                // Pesantren
                gender_pesantren: formData.gender_pesantren,
                hafalan_quran: formData.hafalan_quran,
                kemampuan_baca_quran: formData.kemampuan_baca_quran,
                // SMK
                jurusan_pilihan_1: formData.jurusan_pilihan_1,
                jurusan_pilihan_2: formData.jurusan_pilihan_2,
                alasan_minat_jurusan: formData.alasan_minat_jurusan,
                // PKBM
                program_pkbm: formData.program_pkbm,
                status_pekerjaan: formData.status_pekerjaan,
                alasan_putus_sekolah: formData.alasan_putus_sekolah,
                // Wali
                nama_ayah: formData.nama_ayah,
                nik_ayah: formData.nik_ayah,
                no_hp_ayah: formData.no_hp_ayah,
                nama_ibu: formData.nama_ibu,
                nik_ibu: formData.nik_ibu,
                no_hp_ibu: formData.no_hp_ibu,
                no_kk: formData.no_kk,
                alamat: formData.alamat,
                kota: formData.kota,
                provinsi: formData.provinsi,
                pekerjaan_ortu: formData.pekerjaan_ortu,
                no_wa: formData.no_wa || formData.no_hp_ayah || formData.no_hp_ibu,
                email: formData.email,
            };

            const response = await fetch(process.env.NEXT_PUBLIC_API_URL || '', {
                method: 'POST',
                body: JSON.stringify(payload),
                headers: { 'Content-Type': 'application/json' },
            });

            const result = await response.json();
            if (result.status === 200 && result.data?.success) {
                // P-12 FIX: Toast notif pengganti alert()
                setToast({ type: 'success', message: `Pendaftaran Berhasil! Nomor Pendaftaran Anda: ${result.data.noDaftar}. Simpan nomor ini baik-baik.` });
                // Scroll ke atas agar toast terlihat
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                setToast({ type: 'error', message: result.data?.error || result.message || 'Terjadi kesalahan saat mengirim pendaftaran.' });
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        } catch (error) {
            console.error(error);
            setToast({ type: 'error', message: 'Terjadi kesalahan jaringan/sistem. Pastikan koneksi internet dan URL API sudah benar.' });
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Field classes
    const inputCls = "w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/50 dark:bg-slate-900 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors";
    const inputClsUp = inputCls + " uppercase";
    const labelCls = "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1";
    const reqSpan = <span className="text-red-500">*</span>;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
                        Formulir Pendaftaran Siswa Baru
                    </h1>
                    <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
                        Tahun Ajaran {config?.tahunAjaran || '2026/2027'} — {config?.namaSekolah || 'Sekolah'}
                    </p>
                </div>

                {/* P-12 FIX: Toast Notification (pengganti alert) */}
                {toast && (
                    <div className={`mb-6 p-5 rounded-2xl border flex items-start justify-between gap-4 animate-in fade-in slide-in-from-top-4 duration-300 ${toast.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-800' : 'bg-red-50 dark:bg-red-900/20 border-red-300 dark:border-red-800'}`}>
                        <div className="flex items-start gap-3">
                            <span className="text-2xl flex-shrink-0">{toast.type === 'success' ? '✅' : '❌'}</span>
                            <p className={`font-medium text-sm ${toast.type === 'success' ? 'text-emerald-800 dark:text-emerald-200' : 'text-red-800 dark:text-red-200'}`}>{toast.message}</p>
                        </div>
                        <button onClick={() => setToast(null)} className="text-slate-400 hover:text-slate-600 text-lg font-bold flex-shrink-0">✕</button>
                    </div>
                )}

                {/* Stepper */}
                <div className="mb-8 flex justify-center items-center">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center">
                            <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold border-2 
                                ${step >= i ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white text-slate-400 border-slate-300 dark:bg-slate-800 dark:border-slate-700'}`}>
                                {i}
                            </div>
                            {i < 3 && (
                                <div className={`w-16 h-1 mx-2 rounded-full ${step > i ? 'bg-emerald-600' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Error messages */}
                {stepErrors.length > 0 && (
                    <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl">
                        <p className="font-semibold text-red-700 dark:text-red-300 mb-2">⚠️ Mohon lengkapi data berikut:</p>
                        <ul className="list-disc list-inside text-sm text-red-600 dark:text-red-400 space-y-1">
                            {stepErrors.map((err, i) => <li key={i}>{err}</li>)}
                        </ul>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="glass p-8 rounded-3xl shadow-xl border-emerald-500/10">

                    {/* ===== STEP 1: DATA SANTRI ===== */}
                    {step === 1 && (
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">Tahap 1: Data Calon Siswa</h2>
                            <div className="space-y-6">

                                {/* Pilih Jenjang */}
                                <div>
                                    <label className={labelCls}>Pilih Jenjang Pendidikan {reqSpan}</label>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                        {isLoadingConfig ? (
                                            <div className="col-span-full text-center py-4 text-slate-500">Memuat opsi jenjang...</div>
                                        ) : (config?.jenjangList ?? fields.jenjangList)?.length > 0 ? (
                                            (config?.jenjangList ?? fields.jenjangList).map((j: JenjangItem) => (
                                                <label key={j.label} className={`cursor-pointer rounded-xl border-2 p-3 transition-all duration-200 text-center flex flex-col items-center gap-1 ${formData.jenjang_dipilih === j.label ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/40 shadow-md' : 'border-slate-200 hover:border-emerald-300 dark:border-slate-700'}`}>
                                                    <input type="radio" name="jenjang_dipilih" value={j.label} checked={formData.jenjang_dipilih === j.label} onChange={() => handleRadioChange('jenjang_dipilih', j.label)} className="sr-only" />
                                                    <span className="text-2xl">🏫</span>
                                                    <span className="font-bold text-sm text-slate-800 dark:text-slate-200">{j.label}</span>
                                                    {j.label !== j.base && <span className="text-xs text-slate-500">setara {j.base}</span>}
                                                </label>
                                            ))
                                        ) : (
                                            <div className="col-span-full text-center py-4 text-red-500">Gagal memuat jenjang. Silakan refresh.</div>
                                        )}
                                    </div>
                                </div>

                                <hr className="border-slate-200 dark:border-slate-800" />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    {/* Nama Lengkap */}
                                    <div className="md:col-span-2">
                                        <label className={labelCls}>{fields.labelNama} {reqSpan}</label>
                                        <input name="nama_lengkap" value={formData.nama_lengkap} onChange={handleChange} type="text" className={inputClsUp} placeholder="Sesuai Akta Kelahiran/Ijazah" />
                                    </div>

                                    {/* NIK */}
                                    {fields.tampilNik && (
                                        <div>
                                            <label className={labelCls}>NIK {reqSpan}</label>
                                            <input name="nik" value={formData.nik} onChange={handleChange} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={16} className={inputCls} placeholder="16 Digit NIK di KK" />
                                        </div>
                                    )}

                                    {/* NISN */}
                                    {fields.tampilNisn && (
                                        <div>
                                            <label className={labelCls}>NISN (Opsional)</label>
                                            <input name="nisn" value={formData.nisn} onChange={handleChange} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={10} className={inputCls} placeholder="Kosongkan jika tidak ada" />
                                        </div>
                                    )}

                                    {/* Tempat Lahir */}
                                    <div>
                                        <label className={labelCls}>Tempat Lahir {reqSpan}</label>
                                        <input name="tempat_lahir" value={formData.tempat_lahir} onChange={handleChange} type="text" className={inputClsUp} placeholder="Kota/Kabupaten Lahir" />
                                    </div>

                                    {/* Tanggal Lahir */}
                                    <div>
                                        <label className={labelCls}>Tanggal Lahir {reqSpan}</label>
                                        <input name="tgl_lahir" value={formData.tgl_lahir} onChange={handleChange} type="date" className={inputCls} />
                                    </div>

                                    {/* Jenis Kelamin */}
                                    <div>
                                        <label className={labelCls}>Jenis Kelamin {reqSpan}</label>
                                        <select name="jenis_kelamin" value={formData.jenis_kelamin} onChange={handleChange} className={inputCls}>
                                            <option value="">-- Pilih Jenis Kelamin --</option>
                                            <option value="Laki-laki">Laki-laki</option>
                                            <option value="Perempuan">Perempuan</option>
                                        </select>
                                    </div>

                                    {/* Usia Bulan (PAUD/TK) */}
                                    {fields.tampilUsiaBulan && (
                                        <div>
                                            <label className={labelCls}>Usia Anak (bulan) {reqSpan}</label>
                                            <input name="usia_bulan" value={formData.usia_bulan} onChange={handleChange} type="number" min="0" className={inputCls} placeholder="Cth: 48" />
                                        </div>
                                    )}

                                    {/* Asal Sekolah */}
                                    {!fields.isPaudTk && (
                                        <div>
                                            <label className={labelCls}>{fields.labelSekolahAsal} {!fields.isPkbm && reqSpan}</label>
                                            <input name="asal_sekolah" value={formData.asal_sekolah} onChange={handleChange} type="text" className={inputClsUp} placeholder={fields.isPkbm ? 'Pendidikan terakhir (opsional)' : 'Nama sekolah asal'} />
                                        </div>
                                    )}

                                    {/* Nilai Rata (non PAUD/TK/PKBM) */}
                                    {fields.tampilNilaiRata && (
                                        <div>
                                            <label className={labelCls}>Nilai Rata-Rata Rapor</label>
                                            <input name="nilai_rata" value={formData.nilai_rata} onChange={handleChange} type="number" step="0.01" min="0" max="100" className={inputCls} placeholder="Cth: 85.5" />
                                        </div>
                                    )}
                                </div>

                                {/* === FIELD KHUSUS PER TIPE SEKOLAH === */}

                                {/* Pesantren: Gender + Hafalan */}
                                {fields.tampilGenderPesantren && (
                                    <div className="p-5 bg-teal-50/50 dark:bg-teal-900/10 rounded-2xl border border-teal-200 dark:border-teal-900/30">
                                        <h3 className="font-bold text-teal-800 dark:text-teal-300 mb-3">Data Khusus Pesantren</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className={labelCls}>Kategori Santri {reqSpan}</label>
                                                <select name="gender_pesantren" value={formData.gender_pesantren} onChange={handleChange} className={inputCls}>
                                                    <option value="">-- Pilih --</option>
                                                    <option value="Putra">Putra (Banin)</option>
                                                    <option value="Putri">Putri (Banat)</option>
                                                </select>
                                            </div>
                                            {fields.tampilHafalan && (
                                                <>
                                                    <div>
                                                        <label className={labelCls}>Hafalan Al-Qur&apos;an</label>
                                                        <select name="hafalan_quran" value={formData.hafalan_quran} onChange={handleChange} className={inputCls}>
                                                            <option value="">-- Pilih --</option>
                                                            <option value="Belum hafal">Belum hafal</option>
                                                            <option value="1-5 Juz">1–5 Juz</option>
                                                            <option value="5-10 Juz">5–10 Juz</option>
                                                            <option value="10-20 Juz">10–20 Juz</option>
                                                            <option value="20-30 Juz">20–30 Juz</option>
                                                            <option value="30 Juz (Khatam)">30 Juz (Khatam)</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className={labelCls}>Kemampuan Baca Al-Qur&apos;an</label>
                                                        <select name="kemampuan_baca_quran" value={formData.kemampuan_baca_quran} onChange={handleChange} className={inputCls}>
                                                            <option value="">-- Pilih --</option>
                                                            <option value="Belum lancar">Belum lancar</option>
                                                            <option value="Lancar tanpa tajwid">Lancar tanpa tajwid</option>
                                                            <option value="Lancar dengan tajwid">Lancar dengan tajwid</option>
                                                        </select>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* SMK: Jurusan */}
                                {fields.tampilJurusan && (
                                    <div className="p-5 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-2xl border border-indigo-200 dark:border-indigo-900/30">
                                        <h3 className="font-bold text-indigo-800 dark:text-indigo-300 mb-3">Pilihan Jurusan</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className={labelCls}>Jurusan Pilihan 1 {reqSpan}</label>
                                                <select name="jurusan_pilihan_1" value={formData.jurusan_pilihan_1} onChange={handleChange} className={inputCls}>
                                                    <option value="">-- Pilih Jurusan --</option>
                                                    {fields.jalurList.map(j => <option key={j.key} value={j.key}>{j.label}</option>)}
                                                </select>
                                            </div>
                                            <div>
                                                <label className={labelCls}>Jurusan Pilihan 2 (Opsional)</label>
                                                <select name="jurusan_pilihan_2" value={formData.jurusan_pilihan_2} onChange={handleChange} className={inputCls}>
                                                    <option value="">-- Pilih Jurusan --</option>
                                                    {fields.jalurList.map(j => <option key={j.key} value={j.key}>{j.label}</option>)}
                                                </select>
                                            </div>
                                            <div className="md:col-span-2">
                                                <label className={labelCls}>Alasan / Minat Jurusan</label>
                                                <textarea name="alasan_minat_jurusan" value={formData.alasan_minat_jurusan} onChange={handleChange} rows={2} className={inputCls} placeholder="Ceritakan alasan memilih jurusan ini"></textarea>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* PKBM: Program */}
                                {fields.tampilProgramPkbm && (
                                    <div className="p-5 bg-violet-50/50 dark:bg-violet-900/10 rounded-2xl border border-violet-200 dark:border-violet-900/30">
                                        <h3 className="font-bold text-violet-800 dark:text-violet-300 mb-3">Program PKBM</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className={labelCls}>Program Yang Dipilih {reqSpan}</label>
                                                <select name="program_pkbm" value={formData.program_pkbm} onChange={handleChange} className={inputCls}>
                                                    <option value="">-- Pilih Program --</option>
                                                    {fields.jalurList.map(j => <option key={j.key} value={j.key}>{j.label}</option>)}
                                                </select>
                                            </div>
                                            {fields.tampilStatusPekerjaan && (
                                                <div>
                                                    <label className={labelCls}>Status Pekerjaan</label>
                                                    <select name="status_pekerjaan" value={formData.status_pekerjaan} onChange={handleChange} className={inputCls}>
                                                        <option value="">-- Pilih --</option>
                                                        <option value="Belum Bekerja">Belum Bekerja</option>
                                                        <option value="Bekerja">Bekerja</option>
                                                        <option value="Wiraswasta">Wiraswasta</option>
                                                    </select>
                                                </div>
                                            )}
                                            {fields.tampilAlasanPutus && (
                                                <div className="md:col-span-2">
                                                    <label className={labelCls}>Alasan Putus Sekolah</label>
                                                    <textarea name="alasan_putus_sekolah" value={formData.alasan_putus_sekolah} onChange={handleChange} rows={2} className={inputCls} placeholder="(Opsional)"></textarea>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Jalur Reguler (non-pesantren, non-SMK, non-PKBM) */}
                                {!fields.isPesantren && !fields.isSmk && !fields.isPkbm && fields.jalurList.length > 1 && (
                                    <div>
                                        <label className={labelCls}>Jalur Pendaftaran {reqSpan}</label>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                            {fields.jalurList.map(j => (
                                                <label key={j.key} className={`cursor-pointer rounded-xl border-2 p-3 transition-all text-center ${formData.jalur === j.key ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/40 shadow-md' : 'border-slate-200 hover:border-emerald-300 dark:border-slate-700'}`}>
                                                    <input type="radio" name="jalur" value={j.key} checked={formData.jalur === j.key} onChange={() => handleRadioChange('jalur', j.key)} className="sr-only" />
                                                    <span className="font-bold text-sm text-slate-800 dark:text-slate-200">{j.label}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ===== STEP 2: DATA WALI ===== */}
                    {step === 2 && (
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">Tahap 2: Data Orang Tua / Wali</h2>
                            <div className="space-y-6">

                                {/* Data Ayah */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-900/30">
                                    <div className="md:col-span-2"><h3 className="font-bold text-blue-800 dark:text-blue-300">Data Ayah</h3></div>
                                    <div className="md:col-span-2">
                                        <label className={labelCls}>Nama Ayah (Sesuai KK) {reqSpan}</label>
                                        <input name="nama_ayah" value={formData.nama_ayah} onChange={handleChange} type="text" className={inputClsUp} placeholder="Nama Ayah Lengkap" />
                                    </div>
                                    <div>
                                        <label className={labelCls}>NIK Ayah {reqSpan}</label>
                                        <input name="nik_ayah" value={formData.nik_ayah} onChange={handleChange} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={16} className={inputCls} placeholder="16 Digit NIK Ayah" />
                                    </div>
                                    <div>
                                        <label className={labelCls}>No HP / WhatsApp Ayah {reqSpan}</label>
                                        <input name="no_hp_ayah" value={formData.no_hp_ayah} onChange={handleChange} type="tel" className={inputCls} placeholder="Cth: 0812..." />
                                    </div>
                                </div>

                                {/* Data Ibu */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 bg-rose-50/50 dark:bg-rose-900/10 rounded-2xl border border-rose-100 dark:border-rose-900/30">
                                    <div className="md:col-span-2"><h3 className="font-bold text-rose-800 dark:text-rose-300">Data Ibu</h3></div>
                                    <div className="md:col-span-2">
                                        <label className={labelCls}>Nama Ibu (Sesuai KK) {reqSpan}</label>
                                        <input name="nama_ibu" value={formData.nama_ibu} onChange={handleChange} type="text" className={inputClsUp} placeholder="Nama Ibu Lengkap" />
                                    </div>
                                    <div>
                                        <label className={labelCls}>NIK Ibu {reqSpan}</label>
                                        <input name="nik_ibu" value={formData.nik_ibu} onChange={handleChange} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={16} className={inputCls} placeholder="16 Digit NIK Ibu" />
                                    </div>
                                    <div>
                                        <label className={labelCls}>No HP / WhatsApp Ibu</label>
                                        <input name="no_hp_ibu" value={formData.no_hp_ibu} onChange={handleChange} type="tel" className={inputCls} placeholder="Cth: 0852..." />
                                    </div>
                                </div>

                                {/* Data Keluarga */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 border border-slate-200 dark:border-slate-800 rounded-2xl">
                                    <div>
                                        <label className={labelCls}>Nomor Kartu Keluarga (KK) {reqSpan}</label>
                                        <input name="no_kk" value={formData.no_kk} onChange={handleChange} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={16} className={inputCls} placeholder="16 Digit Nomor KK" />
                                    </div>
                                    <div>
                                        <label className={labelCls}>Pekerjaan Orang Tua</label>
                                        <input name="pekerjaan_ortu" value={formData.pekerjaan_ortu} onChange={handleChange} type="text" className={inputCls} placeholder="Cth: Petani, PNS, Wiraswasta" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className={labelCls}>Alamat Lengkap Domisili {reqSpan}</label>
                                        <textarea name="alamat" value={formData.alamat} onChange={handleChange} rows={3} className={inputClsUp} placeholder="Desa, Kecamatan, RT/RW, Kabupaten, Provinsi"></textarea>
                                    </div>
                                    <div>
                                        <label className={labelCls}>Kota / Kabupaten</label>
                                        <input name="kota" value={formData.kota} onChange={handleChange} type="text" className={inputCls} placeholder="Cth: OKU Timur" />
                                    </div>
                                    <div>
                                        <label className={labelCls}>Provinsi</label>
                                        <input name="provinsi" value={formData.provinsi} onChange={handleChange} type="text" className={inputCls} placeholder="Cth: Sumatera Selatan" />
                                    </div>
                                </div>

                                {/* Kontak */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-2xl border border-emerald-200 dark:border-emerald-900/30">
                                    <div className="md:col-span-2"><h3 className="font-bold text-emerald-800 dark:text-emerald-300">Kontak Yang Bisa Dihubungi</h3></div>
                                    <div>
                                        <label className={labelCls}>No WhatsApp Utama</label>
                                        <input name="no_wa" value={formData.no_wa} onChange={handleChange} type="tel" className={inputCls} placeholder="Kosongkan jika sama dgn HP Ayah" />
                                        <p className="text-xs text-slate-500 mt-1">Jika kosong, otomatis pakai No HP Ayah/Ibu</p>
                                    </div>
                                    <div>
                                        <label className={labelCls}>Email {fields.emailOpsional ? '(Opsional)' : reqSpan}</label>
                                        <input name="email" value={formData.email} onChange={handleChange} type="email" className={inputCls} placeholder="Untuk konfirmasi pendaftaran" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ===== STEP 3: KONFIRMASI ===== */}
                    {step === 3 && (
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">Tahap 3: Konfirmasi</h2>
                            <div className="space-y-5">
                                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
                                    <h3 className="font-bold text-lg mb-4 text-slate-800 dark:text-slate-200 border-b pb-2">Ringkasan Pendaftaran</h3>
                                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4 text-sm">
                                        <div>
                                            <dt className="text-slate-500 dark:text-slate-400">Jenjang Pilihan</dt>
                                            <dd className="font-semibold text-emerald-600 dark:text-emerald-400 text-lg">{formData.jenjang_dipilih}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-slate-500 dark:text-slate-400">Nama</dt>
                                            <dd className="font-semibold text-slate-800 dark:text-slate-200 uppercase">{formData.nama_lengkap || '-'}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-slate-500 dark:text-slate-400">NIK</dt>
                                            <dd className="font-semibold text-slate-800 dark:text-slate-200">{formData.nik || '-'}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-slate-500 dark:text-slate-400">TTL</dt>
                                            <dd className="font-semibold text-slate-800 dark:text-slate-200 uppercase">{formData.tempat_lahir}, {formData.tgl_lahir}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-slate-500 dark:text-slate-400">Jenis Kelamin</dt>
                                            <dd className="font-semibold text-slate-800 dark:text-slate-200">{formData.jenis_kelamin || '-'}</dd>
                                        </div>
                                        {formData.asal_sekolah && (
                                            <div>
                                                <dt className="text-slate-500 dark:text-slate-400">{fields.labelSekolahAsal}</dt>
                                                <dd className="font-semibold text-slate-800 dark:text-slate-200 uppercase">{formData.asal_sekolah}</dd>
                                            </div>
                                        )}
                                        {formData.jalur && <div><dt className="text-slate-500 dark:text-slate-400">Jalur</dt><dd className="font-semibold text-slate-800 dark:text-slate-200">{formData.jalur}</dd></div>}
                                        {formData.gender_pesantren && <div><dt className="text-slate-500 dark:text-slate-400">Kategori</dt><dd className="font-semibold text-slate-800 dark:text-slate-200">{formData.gender_pesantren}</dd></div>}
                                        {formData.jurusan_pilihan_1 && <div><dt className="text-slate-500 dark:text-slate-400">Jurusan</dt><dd className="font-semibold text-slate-800 dark:text-slate-200">{formData.jurusan_pilihan_1}</dd></div>}
                                        {formData.program_pkbm && <div><dt className="text-slate-500 dark:text-slate-400">Program</dt><dd className="font-semibold text-slate-800 dark:text-slate-200">{formData.program_pkbm}</dd></div>}
                                        <div className="sm:col-span-2">
                                            <dt className="text-slate-500 dark:text-slate-400">Nama Ayah / No HP</dt>
                                            <dd className="font-semibold text-slate-800 dark:text-slate-200 capitalize">{formData.nama_ayah} / {formData.no_hp_ayah}</dd>
                                        </div>
                                        <div className="sm:col-span-2">
                                            <dt className="text-slate-500 dark:text-slate-400">Nama Ibu / No HP</dt>
                                            <dd className="font-semibold text-slate-800 dark:text-slate-200 capitalize">{formData.nama_ibu} / {formData.no_hp_ibu || '-'}</dd>
                                        </div>
                                        <div className="sm:col-span-2">
                                            <dt className="text-slate-500 dark:text-slate-400">Alamat</dt>
                                            <dd className="font-semibold text-slate-800 dark:text-slate-200 uppercase">{formData.alamat}</dd>
                                        </div>
                                    </dl>
                                </div>

                                <div className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-200 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 mt-6 text-sm flex gap-3">
                                    <svg className="w-8 h-8 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    <p>Dengan menekan tombol <strong>Kirim Pendaftaran</strong>, saya selaku orang tua/wali menyatakan bahwa seluruh data yang diisi telah benar dan menyetujui aturan tata tertib sekolah.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="mt-10 flex justify-between border-t border-slate-100 dark:border-slate-800 pt-6">
                        {step > 1 ? (
                            <button type="button" onClick={prevStep} className="px-6 py-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800 font-medium transition-colors">
                                Kembali
                            </button>
                        ) : <div></div>}

                        {step < 3 ? (
                            <button type="button" onClick={nextStep} className="px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors shadow-lg shadow-emerald-600/20">
                                Selanjutnya
                            </button>
                        ) : (
                            <button type="submit" disabled={isSubmitting} className="px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors shadow-lg shadow-emerald-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[160px]">
                                {isSubmitting ? (
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                ) : 'Kirim Pendaftaran'}
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
}
