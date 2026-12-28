import { describe, expect, it } from 'vitest';
import { MAX_DESCRIPTION, clip, projectDescription } from '../src/lib/seo.ts';

const base = { summary: 'SLO TM 15 MVA', category: 'Pengawasan', client: 'Rainbow', year: 2024 };

describe('projectDescription', () => {
  it('melengkapi ringkasan pendek dengan layanan, klien, lokasi, dan tahun', () => {
    expect(projectDescription({ ...base, location: 'Batam' })).toBe(
      'SLO TM 15 MVA. Proyek Pengawasan untuk Rainbow, Batam, 2024.',
    );
  });

  it('melewatkan lokasi bila tidak ada atau tidak muat', () => {
    expect(projectDescription(base)).toBe('SLO TM 15 MVA. Proyek Pengawasan untuk Rainbow, 2024.');
    const summary = 'a'.repeat(90) + '.';
    const out = projectDescription({ ...base, summary, location: 'Kawasan Industri Panbil, Batam' });
    expect(out).toBe(`${summary} Proyek Pengawasan untuk Rainbow, 2024.`);
  });

  it('memotong ringkasan panjang di batas kata', () => {
    const out = projectDescription({ ...base, summary: 'kata '.repeat(60) });
    expect(out.length).toBeLessThanOrEqual(MAX_DESCRIPTION);
    expect(out.endsWith('kata…')).toBe(true);
  });
});

describe('clip', () => {
  it('tidak mengubah teks yang sudah pendek', () => {
    expect(clip('  Halo   dunia ')).toBe('Halo dunia');
  });
});
