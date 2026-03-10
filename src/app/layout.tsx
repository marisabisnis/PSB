import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import Link from 'next/link';
import './globals.css';
import { getPublicConfig } from '@/lib/api';
import MobileMenu from '@/components/MobileMenu';
import DarkModeToggle from '@/components/DarkModeToggle';
import { cache } from 'react';

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

// RED-3 FIX: Cache config fetch so generateMetadata and RootLayout share same data
const getCachedConfig = cache(() => getPublicConfig());

export async function generateMetadata(): Promise<Metadata> {
  const config = await getCachedConfig();
  return {
    title: `PSB - ${config?.namaSekolah || 'Sekolah'}`,
    description: `Penerimaan Siswa Baru ${config?.namaSekolah || ''}`,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const config = await getCachedConfig();
  const schoolName = config?.namaSekolah || 'Sekolah';
  const welcomeText = config?.pesanSambutan || 'Mencetak generasi berkualitas.';

  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${outfit.variable} font-sans min-h-screen flex flex-col`}>
        {/* Navigation */}
        <header className="sticky top-0 z-50 glass border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-20">
              <div className="flex-shrink-0 flex items-center">
                <Link href="/" className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {schoolName.split(' ').slice(0, 2).join(' ')} <span className="text-slate-800 dark:text-slate-200">{schoolName.split(' ').slice(2).join(' ')}</span>
                </Link>
              </div>
              <nav className="hidden md:flex space-x-8">
                <Link href="/" className="text-slate-600 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400 font-medium transition-colors">Beranda</Link>
                <Link href="/pendaftaran" className="text-slate-600 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400 font-medium transition-colors">Pendaftaran</Link>
                <Link href="/status" className="text-slate-600 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400 font-medium transition-colors">Cek Status</Link>
                <Link href="/pengumuman" className="text-slate-600 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400 font-medium transition-colors">Pengumuman</Link>
                <Link href="/test" className="text-slate-600 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400 font-medium transition-colors">Test Online</Link>
              </nav>
              <div className="flex items-center gap-2">
                <div className="hidden md:block"><DarkModeToggle /></div>
                <div className="md:hidden flex items-center">
                  <DarkModeToggle />
                  <MobileMenu />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-grow">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-slate-900 border-t border-slate-800 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center text-slate-400">
              <div className="mb-4 md:mb-0">
                <span className="text-lg font-semibold text-white">{schoolName}</span>
                <p className="mt-2 text-sm max-w-md">{welcomeText}</p>
              </div>
              <div className="text-sm">
                &copy; {new Date().getFullYear()} {schoolName}. All rights reserved.
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
