import { z } from 'astro/zod';

export const serviceOptions = [
  'Studi Kelayakan Energi',
  'Perencanaan Sistem Tenaga Listrik',
  'Mitigasi Sistem Ketenagalistrikan',
  'Pengawasan Konstruksi & Instalasi',
  'Lainnya / belum yakin',
] as const;

/** Waktu minimum (ms) sejak formulir dibuka; pengiriman lebih cepat dianggap bot. */
export const MIN_FILL_MS = 3000;

export const contactSchema = z.object({
  nama: z.string().trim().min(2, 'Nama minimal 2 huruf.').max(100),
  perusahaan: z.string().trim().max(150).optional().default(''),
  email: z.email('Alamat email tidak valid.').trim().max(200),
  telepon: z
    .string()
    .trim()
    .regex(/^[+0-9 ()-]{8,20}$/, 'Nomor telepon tidak valid.'),
  layanan: z.enum(serviceOptions, { error: 'Pilih layanan yang dibutuhkan.' }),
  pesan: z.string().trim().min(10, 'Pesan minimal 10 karakter.').max(5000),
  persetujuan: z.literal('ya', { error: 'Centang persetujuan penggunaan data.' }),
});

export type ContactInput = z.infer<typeof contactSchema>;
