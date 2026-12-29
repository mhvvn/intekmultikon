import { describe, expect, it } from 'vitest';
import { clientNames, hasCaseStudy, projectHref } from '../src/lib/project.ts';

describe('hasCaseStudy', () => {
  it('benar bila ada latar belakang, lingkup, atau hasil', () => {
    expect(hasCaseStudy({ background: 'Latar' })).toBe(true);
    expect(hasCaseStudy({ scope: ['Survei'] })).toBe(true);
    expect(hasCaseStudy({ result: 'IUPTLU terbit' })).toBe(true);
  });

  it('salah bila semuanya kosong', () => {
    expect(hasCaseStudy({})).toBe(false);
    expect(hasCaseStudy({ background: '  ', scope: [], result: '' })).toBe(false);
  });
});

describe('projectHref', () => {
  it('menuju halaman studi kasus atau kartu di halaman Proyek', () => {
    expect(projectHref({ slug: 'panbil', result: 'IUPTLU terbit' })).toBe('/proyek/panbil');
    expect(projectHref({ slug: 'slo-tm' })).toBe('/proyek#slo-tm');
  });
});

describe('clientNames', () => {
  it('memisah klien gabungan dan membuang duplikat', () => {
    expect(
      clientNames([
        { client: 'LKS · Caterpillar Industries Batam' },
        { client: 'Caterpillar Industries Batam · LKS' },
        { client: 'PT Marubeni Global Indonesia' },
        { client: 'Marubeni  Global Indonesia' },
        { client: '' },
      ]),
    ).toEqual(['LKS', 'Caterpillar Industries Batam', 'PT Marubeni Global Indonesia']);
  });
});
