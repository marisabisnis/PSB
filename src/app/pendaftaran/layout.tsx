import type { Metadata } from 'next';

// P-11 FIX: SEO Metadata untuk halaman pendaftaran
export const metadata: Metadata = {
    title: 'Pendaftaran Siswa Baru — PSB Pro',
    description: 'Formulir pendaftaran siswa baru secara online. Isi data diri dan dokumen dengan mudah dan cepat.',
};

export default function PendaftaranLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
