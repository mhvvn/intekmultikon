/**
 * Menyimpan kiriman formulir kontak ke D1 (tabel pesan_masuk), supaya calon klien tidak
 * hilang bila email notifikasi gagal. D1 tidak bisa dibaca publik; isinya dibuka lewat
 * dashboard Cloudflare → D1 → intekmultikon-pesan → Console.
 */
import type { ContactInput } from '@/lib/contact';
import { bindings } from './cloudflare';

export const pesanEnabled = Boolean(bindings.DB);

// Tabel dibuat sendiri saat kiriman pertama, jadi tidak perlu langkah migrasi terpisah.
const CREATE_TABLE = `CREATE TABLE IF NOT EXISTS pesan_masuk (
  id TEXT PRIMARY KEY,
  diterima TEXT NOT NULL,
  nama TEXT NOT NULL,
  perusahaan TEXT,
  email TEXT NOT NULL,
  telepon TEXT NOT NULL,
  layanan TEXT NOT NULL,
  pesan TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'baru',
  catatan TEXT
)`;

export async function savePesan(data: ContactInput): Promise<void> {
  const db = bindings.DB;
  if (!db) throw new Error('Binding D1 "DB" tidak tersedia.');
  await db.batch([
    db.prepare(CREATE_TABLE),
    db
      .prepare(
        'INSERT INTO pesan_masuk (id, diterima, nama, perusahaan, email, telepon, layanan, pesan) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      )
      .bind(
        crypto.randomUUID(),
        new Date().toISOString(),
        data.nama,
        data.perusahaan || null,
        data.email,
        data.telepon,
        data.layanan,
        data.pesan,
      ),
  ]);
}
