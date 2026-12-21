/**
 * Pembantu menulis Portable Text secara ringkas untuk data cadangan.
 * Bentuknya sama dengan yang disimpan Sanity, sehingga bisa langsung diimpor.
 */
import type { PortableTextBlock } from '@portabletext/types';

let counter = 0;
const key = () => `k${(counter++).toString(36)}`;

function span(text: string) {
  return { _type: 'span', _key: key(), text, marks: [] as string[] };
}

function block(style: string, text: string, extra: Record<string, unknown> = {}): PortableTextBlock {
  return { _type: 'block', _key: key(), style, markDefs: [], children: [span(text)], ...extra } as PortableTextBlock;
}

export const p = (text: string) => block('normal', text);
export const lead = (text: string) => block('lead', text);
export const h2 = (text: string) => block('h2', text);
export const h3 = (text: string) => block('h3', text);
export const quote = (text: string) => block('blockquote', text);
export const bullet = (text: string) => block('normal', text, { listItem: 'bullet', level: 1 });

export function callout(label: string, text: string): PortableTextBlock {
  return { _type: 'callout', _key: key(), label, text } as unknown as PortableTextBlock;
}

export function dataTable(caption: string, header: string[], rows: string[][]): PortableTextBlock {
  return {
    _type: 'dataTable',
    _key: key(),
    caption,
    header,
    rows: rows.map((cells) => ({ _type: 'row', _key: key(), cells })),
  } as unknown as PortableTextBlock;
}
