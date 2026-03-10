import Link from 'next/link';
import { getPublicConfig, JenjangItem } from '@/lib/api';

// B-7 FIX: Emoji icons per jenjang base
const jenjangIcons: Record<string, string> = {
  PAUD: '🌱', TK: '🌈', SD: '📚', SMP: '🏫', SMA: '🎓', SMK: '⚙️', PKBM: '📖',
};

export const metadata = {
  title: 'PSB Pro — Sistem Pendaftaran Siswa Baru Digital',
  description: 'Daftarkan putra-putri Anda secara online. Sistem pendaftaran siswa baru yang mudah, cepat, dan transparan.',
};

export default async function Home() {
  const config = await getPublicConfig();
  const schoolName = config?.namaSekolah || "Sekolah";
  const welcomeText = config?.pesanSambutan || `${schoolName} membuka pendaftaran siswa baru. Daftarkan putra-putri Anda sekarang.`;
  const tahunAjaran = config?.tahunAjaran || "2026/2027";
  const catatan = config?.catatan || '';
  const jenjangList: JenjangItem[] = config?.jenjangList || [];
  const tipeSekolah = config?.tipeSekolah || 'reguler_negeri';

  // B-7 FIX: Determine school-specific label
  const isPesantren = tipeSekolah.toLowerCase().includes('pesantren');
  const siswaSebutan = isPesantren ? 'Santri' : 'Siswa';

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section — B-9 FIX: CSS gradient instead of external Unsplash image */}
      <section className="relative text-white overflow-hidden py-32 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900">
        {/* Decorative shapes */}
        <div className="absolute inset-0 z-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-400 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-500 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4"></div>
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-start justify-center text-left">
          <div className="inline-block py-1 px-3 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-sm font-semibold mb-6 tracking-wide">
            Penerimaan {siswaSebutan} Baru {tahunAjaran}
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 max-w-3xl leading-tight">
            Selamat Datang di <span className="text-emerald-400">{schoolName}</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mb-10 leading-relaxed">
            {welcomeText}
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/pendaftaran"
              className="px-8 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-lg transition-all duration-300 shadow-lg shadow-emerald-600/30 hover:-translate-y-1 text-center"
            >
              Daftar Sekarang
            </Link>
            <Link
              href="/status"
              className="px-8 py-4 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 font-semibold text-lg transition-all duration-300 text-center"
            >
              Cek Status Pendaftaran
            </Link>
          </div>
        </div>
      </section>

      {/* B-7 FIX: Jenjang Section — Dinamis dari config.jenjangList */}
      {jenjangList.length > 0 && (
        <section className="py-16 bg-white dark:bg-slate-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
                Program Pendidikan
              </h2>
              <div className="w-24 h-1.5 bg-emerald-500 mx-auto rounded-full"></div>
              <p className="mt-6 text-slate-600 dark:text-slate-400 max-w-3xl mx-auto text-lg leading-relaxed">
                {schoolName} membuka {jenjangList.length} jenjang pendidikan untuk tahun ajaran {tahunAjaran}.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {jenjangList.map((j, i) => {
                const icon = jenjangIcons[j.base?.toUpperCase()] || '🏫';
                const colors = [
                  'border-pink-500 bg-pink-50 dark:bg-pink-900/10',
                  'border-orange-500 bg-orange-50 dark:bg-orange-900/10',
                  'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/10',
                  'border-teal-500 bg-teal-50 dark:bg-teal-900/10',
                  'border-blue-500 bg-blue-50 dark:bg-blue-900/10',
                  'border-rose-500 bg-rose-50 dark:bg-rose-900/10',
                  'border-violet-500 bg-violet-50 dark:bg-violet-900/10',
                  'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/10',
                ];
                const colorCls = colors[i % colors.length];
                return (
                  <div key={j.label} className={`p-6 rounded-3xl border-l-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${colorCls}`}>
                    <div className="text-4xl mb-3">{icon}</div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{j.label}</h3>
                    {j.label !== j.base && (
                      <p className="text-sm text-slate-500 dark:text-slate-400">Setara {j.base}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Catatan Tambahan (jika ada di config) */}
      {catatan && (
        <section className="py-12 bg-slate-50 dark:bg-slate-900">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="glass p-8 rounded-3xl shadow-lg border-l-4 border-l-amber-500">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">📋</span>
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">Catatan Penting</h3>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{catatan}</p>
            </div>
          </div>
        </section>
      )}

      {/* CTA Bottom */}
      <section className="py-20 bg-emerald-600 dark:bg-emerald-900 text-white text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">Pendaftaran {siswaSebutan} Baru Dibuka!</h2>
          <p className="text-emerald-100 text-lg mb-10">Jangan lewatkan kesempatan untuk bergabung bersama keluarga besar {schoolName}.</p>
          <Link
            href="/pendaftaran"
            className="inline-block px-10 py-4 rounded-xl bg-white text-emerald-700 font-bold text-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
          >
            Mulai Daftar Online Sekarang
          </Link>
        </div>
      </section>
    </div>
  );
}
