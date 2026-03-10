export interface JenjangItem {
    label: string;
    base: string;
}

export interface GelombangInfo {
    nomor: number;
    nama: string;
    buka: string;
    tutup: string;
    kuotaTambahan: number;
    isOpen: boolean;
}

export interface JalurItem {
    key: string;
    label: string;
    kuota: number;
}

export interface FormFields {
    isPaudTk: boolean;
    isPkbm: boolean;
    isPesantren: boolean;
    isSmk: boolean;
    multiJenjang: boolean;
    jenjangList: JenjangItem[];
    tampilNisn: boolean;
    tampilNilaiRata: boolean;
    tampilNik: boolean;
    tampilUsiaBulan: boolean;
    tampilHafalan: boolean;
    tampilGenderPesantren: boolean;
    tampilJurusan: boolean;
    tampilProgramPkbm: boolean;
    tampilStatusPekerjaan: boolean;
    tampilAlasanPutus: boolean;
    jalurList: JalurItem[];
    labelNama: string;
    labelOrtu: string;
    labelSekolahAsal: string;
    emailOpsional: boolean;
    waNomor: boolean;
    modeSederhana: boolean;
    // B-13 FIX: Proper type instead of any
    dokumen: Record<string, string[]>;
}

export interface PublicData {
    namaSekolah: string;
    tipeSekolah: string;
    jenjang: string;
    jenjangList: JenjangItem[];
    multiJenjang: boolean;
    tahunAjaran: string;
    logoUrl: string;
    warnaPrimer: string;
    warnaAksen: string;
    pesanSambutan: string;
    catatan: string;
    tglBuka: string;
    tglTutup: string;
    modeSederhana: boolean;
    infotesKeagamaan: string;
    gelombang: GelombangInfo;
    fields: FormFields;
}

export interface ApiResponse<T> {
    status: number;
    message: string;
    data: T;
}

// B-11 FIX: Client-side in-memory cache (5 min TTL)
let _clientCache: { data: PublicData | null; expiry: number } | null = null;
const CLIENT_CACHE_TTL = 5 * 60 * 1000; // 5 menit

export async function getPublicConfig(): Promise<PublicData | null> {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
        console.error('NEXT_PUBLIC_API_URL is not set.');
        return null;
    }

    const isServer = typeof window === 'undefined';

    // B-11 FIX: Return cached data jika masih valid (client-side only)
    if (!isServer && _clientCache && Date.now() < _clientCache.expiry) {
        return _clientCache.data;
    }

    try {
        const fetchOptions: RequestInit = {
            method: 'GET',
            headers: { 'Accept': 'application/json' },
            ...(isServer ? { next: { revalidate: 60 } } as RequestInit : { cache: 'no-store' as RequestCache }),
        };

        const res = await fetch(`${apiUrl}?action=getPublicData`, fetchOptions);

        if (!res.ok) {
            console.error('Failed to fetch public data:', res.statusText);
            return null;
        }

        const json: ApiResponse<PublicData> = await res.json();
        if (json.status === 200 && json.data) {
            // B-11 FIX: Simpan ke cache client-side
            if (!isServer) {
                _clientCache = { data: json.data, expiry: Date.now() + CLIENT_CACHE_TTL };
            }
            return json.data;
        }
        return null;
    } catch (err) {
        console.error('Network error when fetching public data:', err);
        return null;
    }
}
