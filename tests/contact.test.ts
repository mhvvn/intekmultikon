import { describe, expect, it } from 'vitest';
import { contactSchema } from '@/lib/contact';

const valid = {
  nama: 'Budi Santoso',
  perusahaan: 'PT Contoh',
  email: 'budi@example.com',
  telepon: '+62 812-3456-7890',
  layanan: 'Studi Kelayakan Energi',
  pesan: 'Kami ingin berkonsultasi soal studi kelayakan.',
  persetujuan: 'ya',
};

function errorsFor(input: Record<string, unknown>) {
  const result = contactSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((i) => i.path.join('.'));
}

describe('contactSchema', () => {
  it('menerima isian yang lengkap dan merapikan spasi', () => {
    const result = contactSchema.parse({ ...valid, nama: '  Budi Santoso  ' });
    expect(result.nama).toBe('Budi Santoso');
  });

  it('mengisi perusahaan dengan string kosong bila tidak dikirim', () => {
    const { perusahaan: _, ...tanpaPerusahaan } = valid;
    expect(contactSchema.parse(tanpaPerusahaan).perusahaan).toBe('');
  });

  it.each([
    ['nama', { nama: 'B' }],
    ['email', { email: 'bukan-email' }],
    ['telepon', { telepon: '123' }],
    ['telepon', { telepon: '0812<script>' }],
    ['layanan', { layanan: 'Layanan lain' }],
    ['pesan', { pesan: 'pendek' }],
    ['pesan', { pesan: 'x'.repeat(5001) }],
    ['persetujuan', { persetujuan: 'tidak' }],
  ])('menolak %s yang tidak valid (%o)', (field, override) => {
    expect(errorsFor({ ...valid, ...override })).toContain(field);
  });

  it('menolak bila persetujuan tidak dicentang', () => {
    const { persetujuan: _, ...tanpaPersetujuan } = valid;
    expect(errorsFor(tanpaPersetujuan)).toContain('persetujuan');
  });
});
