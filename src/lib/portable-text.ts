import { escapeHTML, toHTML, uriLooksSafe, type PortableTextComponents } from '@portabletext/to-html';
import type { PortableTextBlock } from '@portabletext/types';
import { sanityImageUrl, type SanityImage } from './sanity';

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

/** Daftar isi dari semua heading h2. */
export function headingsFrom(blocks: PortableTextBlock[]): { id: string; text: string }[] {
  return blocks
    .filter((b) => b._type === 'block' && b.style === 'h2')
    .map((b) => {
      const text = blockText(b);
      return { id: slugify(text), text };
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

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => `<p>${children}</p>`,
    lead: ({ children }) => `<p class="lead">${children}</p>`,
    h2: ({ value, children }) => `<h2 id="${slugify(blockText(value))}">${children}</h2>`,
    h3: ({ children }) => `<h3>${children}</h3>`,
    blockquote: ({ children }) => `<blockquote>${children}</blockquote>`,
  },
  marks: {
    link: ({ children, value }) => {
      const href: string = value?.href ?? '';
      if (!uriLooksSafe(href)) return children;
      const external = /^https?:\/\//.test(href) && !href.includes('intekmultikon.com');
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
      const src = sanityImageUrl(value, 1480);
      if (!src) return '';
      const caption = value.caption ? `<figcaption>${escapeHTML(value.caption)}</figcaption>` : '';
      return `<figure><img src="${escapeHTML(src)}" alt="${escapeHTML(value.alt ?? '')}" loading="lazy" decoding="async">${caption}</figure>`;
    },
  },
};

export function renderPortableText(blocks: PortableTextBlock[]): string {
  return toHTML(blocks, { components, onMissingComponent: false });
}
