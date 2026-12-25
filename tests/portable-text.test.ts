import type { PortableTextBlock } from '@portabletext/types';
import { describe, expect, it } from 'vitest';
import { headingsFrom, plainText, renderPortableText, slugify } from '@/lib/portable-text';

let key = 0;
const block = (text: string, style = 'normal', markDefs: unknown[] = [], marks: string[] = []): PortableTextBlock =>
  ({
    _type: 'block',
    _key: `b${key++}`,
    style,
    markDefs,
    children: [{ _type: 'span', _key: `s${key++}`, text, marks }],
  }) as PortableTextBlock;

const link = (text: string, href: string) => block(text, 'normal', [{ _type: 'link', _key: 'l1', href }], ['l1']);

describe('slugify', () => {
  it('membuat id dari judul', () => {
    expect(slugify('Tahap 1: Wilayah Usaha')).toBe('tahap-1-wilayah-usaha');
  });
  it('membuang aksen dan tanda baca di tepi', () => {
    expect(slugify('  Énergi & Daya!  ')).toBe('energi-daya');
  });
});

describe('headingsFrom', () => {
  it('hanya mengambil h2 dan memberi akhiran untuk judul kembar', () => {
    const blocks = [
      block('Ringkasan', 'h2'),
      block('isi'),
      block('Detail', 'h3'),
      block('Ringkasan', 'h2'),
      block('Ringkasan', 'h2'),
    ];
    expect(headingsFrom(blocks).map((h) => h.id)).toEqual(['ringkasan', 'ringkasan-2', 'ringkasan-3']);
  });
  it('memakai "bagian" untuk judul tanpa huruf atau angka', () => {
    expect(headingsFrom([block('!!!', 'h2')])[0].id).toBe('bagian');
  });
});

describe('plainText', () => {
  it('menggabungkan teks semua blok', () => {
    expect(plainText([block('Satu'), block('Dua', 'h2')])).toBe('Satu Dua');
  });
});

describe('renderPortableText', () => {
  it('memberi id h2 yang sama dengan daftar isi', () => {
    const blocks = [block('Ringkasan', 'h2'), block('Ringkasan', 'h2')];
    const html = renderPortableText(blocks);
    for (const { id } of headingsFrom(blocks)) expect(html).toContain(`<h2 id="${id}">`);
  });

  it('meng-escape HTML di dalam teks', () => {
    const html = renderPortableText([block('<script>alert(1)</script>')]);
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('membuka tautan ke domain lain di tab baru dengan rel aman', () => {
    const html = renderPortableText([link('ESDM', 'https://esdm.go.id/')]);
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
  });

  it('tidak membuka tab baru untuk tautan ke domain sendiri atau tautan relatif', () => {
    expect(renderPortableText([link('Kontak', 'https://intekmultikon.com/kontak')])).not.toContain('target=');
    expect(renderPortableText([link('Kontak', 'https://www.intekmultikon.com/kontak')])).not.toContain('target=');
    expect(renderPortableText([link('Kontak', '/kontak')])).not.toContain('target=');
  });

  it('membuang tautan javascript: tetapi mempertahankan teksnya', () => {
    const html = renderPortableText([link('klik', 'javascript:alert(1)')]);
    expect(html).not.toContain('javascript:');
    expect(html).toContain('klik');
  });

  it('meng-escape isi callout dan tabel', () => {
    const html = renderPortableText([
      { _type: 'callout', _key: 'c1', label: 'catatan', text: '<b>x</b>' } as unknown as PortableTextBlock,
      {
        _type: 'dataTable',
        _key: 't1',
        header: ['<i>A</i>'],
        rows: [{ cells: ['"B"'] }],
      } as unknown as PortableTextBlock,
    ]);
    expect(html).toContain('CATATAN');
    expect(html).not.toMatch(/<b>|<i>/);
  });
});
