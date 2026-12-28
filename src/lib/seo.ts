/** Bantuan SEO: deskripsi meta yang pas panjangnya untuk hasil pencarian. */
import type { Project } from './types.ts';

/** Google biasanya memotong deskripsi di sekitar 155–160 karakter. */
export const MAX_DESCRIPTION = 158;

const sentence = (s: string) => {
  const t = s.trim().replace(/\s+/g, ' ');
  return /[.!?]$/.test(t) ? t : `${t}.`;
};

/** Potong di batas kata dan beri elipsis bila teks lebih panjang dari `max`. */
export function clip(text: string, max = MAX_DESCRIPTION): string {
  const t = text.trim().replace(/\s+/g, ' ');
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:–—-]+$/, '')}…`;
}

/**
 * Deskripsi halaman proyek: ringkasan, lalu jenis layanan, klien, lokasi, dan tahun bila masih muat.
 * Contoh: "Pengukuran power quality pada LVMDB. Proyek Mitigasi & Pengujian untuk Pegaunihan, 2026."
 */
export function projectDescription(p: Pick<Project, 'summary' | 'category' | 'client' | 'location' | 'year'>): string {
  const summary = sentence(p.summary);
  const tail = (withLocation: boolean) =>
    ` Proyek ${p.category} untuk ${p.client}${withLocation && p.location ? `, ${p.location}` : ''}, ${p.year}.`;
  for (const candidate of [summary + tail(true), summary + tail(false)]) {
    if (candidate.length <= MAX_DESCRIPTION) return candidate;
  }
  return clip(summary);
}
