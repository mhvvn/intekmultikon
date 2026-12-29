/** Aturan halaman proyek: hanya proyek dengan studi kasus yang punya halaman detail sendiri. */
import type { Project } from './types.ts';

type Story = Pick<Project, 'background' | 'scope' | 'result'>;

/** Studi kasus = ada latar belakang, lingkup pekerjaan, atau hasil (diisi di /admin). */
export function hasCaseStudy(p: Story): boolean {
  return Boolean(p.background?.trim() || p.scope?.length || p.result?.trim());
}

/**
 * Tujuan tautan sebuah proyek: halaman studi kasus, atau kartunya di halaman Proyek
 * (kartu itu memuat semua info proyek yang belum punya studi kasus).
 */
export function projectHref(p: Story & Pick<Project, 'slug'>): string {
  return hasCaseStudy(p) ? `/proyek/${p.slug}` : `/proyek#${p.slug}`;
}
