const long = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const medium = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const short = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

const toDate = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00:00+07:00` : iso);

/** "Jumat, 12 Desember 2026" */
export const formatDateLong = (iso: string) => long.format(toDate(iso));
/** "12 Desember 2026" */
export const formatDate = (iso: string) => medium.format(toDate(iso));
/** "12 Des 2026" */
export const formatDateShort = (iso: string) => short.format(toDate(iso)).replace('.', '');

export const statusLabel = { selesai: 'Selesai', berjalan: 'Berjalan' } as const;

/**
 * Benar bila teks benar-benar terisi: bukan kosong dan bukan placeholder
 * dalam kurung siku seperti "[Estimasi menunggu data perusahaan]".
 */
export const isFilled = (value?: string | null): value is string => {
  const v = value?.trim() ?? '';
  return v !== '' && !/^\[.*\]$/s.test(v);
};
