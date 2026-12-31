import { describe, expect, it } from 'vitest';
import { isFilled } from '../src/lib/format.ts';

describe('isFilled', () => {
  it('salah untuk teks kosong dan placeholder dalam kurung siku', () => {
    expect(isFilled(undefined)).toBe(false);
    expect(isFilled(null)).toBe(false);
    expect(isFilled('   ')).toBe(false);
    expect(isFilled('[Estimasi menunggu data perusahaan]')).toBe(false);
    expect(isFilled('  [TAHUN]  ')).toBe(false);
  });

  it('benar untuk teks yang terisi', () => {
    expect(isFilled('4–8 minggu')).toBe(true);
    expect(isFilled('Laporan [draf dan final]')).toBe(true);
  });
});
