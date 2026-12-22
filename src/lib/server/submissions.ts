/**
 * Menyimpan kiriman formulir kontak ke Sanity sebagai dokumen "contactSubmission",
 * supaya calon klien tidak hilang bila email gagal terkirim. Hanya dipakai oleh /api/kontak.
 * Aktif bila PUBLIC_SANITY_PROJECT_ID dan SANITY_WRITE_TOKEN diisi.
 */
import { createClient } from '@sanity/client';
import { PUBLIC_SANITY_DATASET, PUBLIC_SANITY_PROJECT_ID } from 'astro:env/client';
import { SANITY_WRITE_TOKEN } from 'astro:env/server';
import type { ContactInput } from '@/lib/contact';

export const submissionsEnabled = Boolean(PUBLIC_SANITY_PROJECT_ID && SANITY_WRITE_TOKEN);

const client = submissionsEnabled
  ? createClient({
      projectId: PUBLIC_SANITY_PROJECT_ID!,
      dataset: PUBLIC_SANITY_DATASET,
      apiVersion: '2025-01-01',
      token: SANITY_WRITE_TOKEN,
      useCdn: false,
    })
  : null;

/**
 * ID diawali "kontak." karena dokumen yang ID-nya mengandung titik tidak bisa dibaca
 * tanpa token, bahkan di dataset publik. Data pribadi pengirim tidak ikut terbuka.
 */
export async function saveSubmission(data: ContactInput): Promise<void> {
  if (!client) throw new Error('Penyimpanan kiriman belum diatur.');
  await client.create({
    _id: `kontak.${crypto.randomUUID()}`,
    _type: 'contactSubmission',
    nama: data.nama,
    perusahaan: data.perusahaan,
    email: data.email,
    telepon: data.telepon,
    layanan: data.layanan,
    pesan: data.pesan,
    diterima: new Date().toISOString(),
    status: 'baru',
  });
}
