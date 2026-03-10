import type { Metadata } from 'next';

// P-11 FIX: SEO Metadata untuk halaman test online
export const metadata: Metadata = {
    title: 'Ujian Seleksi Online — PSB Pro',
    description: 'Ujian seleksi masuk online untuk calon siswa baru.',
};

export default function TestLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
