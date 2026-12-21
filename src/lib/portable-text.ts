import { escapeHTML, toHTML, uriLooksSafe, type PortableTextComponents } from '@portabletext/to-html';
import type { PortableTextBlock } from '@portabletext/types';
import { sanityImageAttrs, type SanityImage } from './sanity';

/** id anchor dari judul, mis. "Tahap 1: Wilayah usaha" → "tahap-1-wilayah-usaha". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function blockText(block: PortableTextBlock): string {
  const children = (block as { children?: { text?: string }[] }).children ?? [];
  return children.map((c) => c.text ?? '').join('');
}

export function plainText(blocks: PortableTextBlock[]): string {
  return blocks.map((b) => (b._type === 'block' ? blockText(b) : ((b as { text?: string }).text ?? ''))).join(' ');
}

/** Tautan http(s) ke domain lain (bukan intekmultikon.com atau subdomainnya). */
function isExternal(href: string): boolean {
  if (!/^https?:\/\//i.test(href)) return false;
  try {
    const host = new URL(href).hostname.toLowerCase();
    return host !== 'intekmultikon.com' && !host.endsWith('.intekmultikon.com');
  } catch {
    return true;
  }
}

/**
 * Daftar isi dari semua heading h2, urut sesuai kemunculan. Judul yang sama diberi
 * akhiran "-2", "-3", dst. supaya tidak ada id kembar.
 */
export function headingsFrom(blocks: PortableTextBlock[]): { id: string; text: string }[] {
  const seen = new Map<string, number>();
  return blocks
    .filter((b) => b._type === 'block' && b.style === 'h2')
    .map((b) => {
      const text = blockText(b);
      const base = slugify(text) || 'bagian';
      const n = (seen.get(base) ?? 0) + 1;
      seen.set(base, n);
      return { id: n === 1 ? base : `${base}-${n}`, text };
    });
}

interface Callout {
  label?: string;
  text: string;
}
interface DataTable {
  caption?: string;
  header?: string[];
  rows?: { cells?: string[] }[];
}

/** Komponen render. `nextHeadingId` memberi id h2 berikutnya, sama urutannya dengan headingsFrom. */
const makeComponents = (nextHeadingId: () => string): PortableTextComponents => ({
  block: {
    normal: ({ children }) => `<p>${children}</p>`,
    lead: ({ children }) => `<p class="lead">${children}</p>`,
    h2: ({ children }) => `<h2 id="${escapeHTML(nextHeadingId())}">${children}</h2>`,
    h3: ({ children }) => `<h3>${children}</h3>`,
    blockquote: ({ children }) => `<blockquote>${children}</blockquote>`,
  },
  marks: {
    link: ({ children, value }) => {
      const href: string = value?.href ?? '';
      if (!uriLooksSafe(href)) return children;
      const external = isExternal(href);
      const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${escapeHTML(href)}"${attrs}>${children}</a>`;
    },
  },
  types: {
    callout: ({ value }: { value: Callout }) =>
      `<div class="callout">${value.label ? `<div class="callout-label">${escapeHTML(value.label.toUpperCase())}</div>` : ''}<p>${escapeHTML(value.text ?? '')}</p></div>`,
    dataTable: ({ value }: { value: DataTable }) => {
      const head = value.header?.length
        ? `<thead><tr>${value.header.map((h) => `<th scope="col">${escapeHTML(h)}</th>`).join('')}</tr></thead>`
        : '';
      const rows = (value.rows ?? [])
        .map((r) => `<tr>${(r.cells ?? []).map((c) => `<td>${escapeHTML(c)}</td>`).join('')}</tr>`)
        .join('');
      const caption = value.caption ? `<caption>${escapeHTML(value.caption)}</caption>` : '';
      return `<div class="overflow-x-auto"><table>${caption}${head}<tbody>${rows}</tbody></table></div>`;
    },
    image: ({ value }: { value: SanityImage & { caption?: string } }) => {
      const img = sanityImageAttrs(value, [480, 740, 1100, 1480]);
      if (!img) return '';
      const size = img.width && img.height ? ` width="${img.width}" height="${img.height}"` : '';
      const caption = value.caption ? `<figcaption>${escapeHTML(value.caption)}</figcaption>` : '';
      return `<figure><img src="${escapeHTML(img.src)}" srcset="${escapeHTML(img.srcset)}" sizes="(min-width: 800px) 740px, 100vw"${size} alt="${escapeHTML(value.alt ?? '')}" loading="lazy" decoding="async">${caption}</figure>`;
    },
  },
});

export function renderPortableText(blocks: PortableTextBlock[]): string {
  // toHTML merender blok berurutan, jadi id h2 bisa diambil satu per satu dari daftar isi.
  const ids = headingsFrom(blocks).map((h) => h.id);
  let i = 0;
  const components = makeComponents(() => ids[i++] ?? 'bagian');
  return toHTML(blocks, { components, onMissingComponent: false });
}
