import type { Metadata } from 'next';

// P-11 FIX: SEO Metadata untuk halaman cek status
export const metadata: Metadata = {
    title: 'Cek Status Pendaftaran — PSB Pro',
    description: 'Periksa status pendaftaran siswa baru Anda dengan nomor pendaftaran, NIK, NISN, atau nomor WhatsApp.',
};

export default function StatusLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
