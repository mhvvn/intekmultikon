import { defineArrayMember, defineField, defineType } from 'sanity';

/** Isi artikel: paragraf, subjudul, kutipan, daftar, gambar, catatan teknis, dan tabel. */
export const blockContent = defineType({
  name: 'blockContent',
  title: 'Isi',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        { title: 'Paragraf', value: 'normal' },
        { title: 'Paragraf pembuka (besar)', value: 'lead' },
        { title: 'Subjudul (masuk daftar isi)', value: 'h2' },
        { title: 'Sub-subjudul', value: 'h3' },
        { title: 'Kutipan', value: 'blockquote' },
      ],
      lists: [
        { title: 'Butir', value: 'bullet' },
        { title: 'Nomor', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Tebal', value: 'strong' },
          { title: 'Miring', value: 'em' },
        ],
        annotations: [
          defineArrayMember({
            name: 'link',
            title: 'Tautan',
            type: 'object',
            fields: [
              defineField({
                name: 'href',
                title: 'URL',
                type: 'url',
                validation: (r) => r.uri({ allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel'] }),
              }),
            ],
          }),
        ],
      },
    }),
    defineArrayMember({
      type: 'image',
      title: 'Gambar',
      options: { hotspot: true },
      fields: [
        defineField({ name: 'alt', title: 'Teks alternatif', type: 'string', validation: (r) => r.required() }),
        defineField({ name: 'caption', title: 'Keterangan', type: 'string' }),
      ],
    }),
    defineArrayMember({
      name: 'callout',
      title: 'Catatan teknis',
      type: 'object',
      fields: [
        defineField({ name: 'label', title: 'Label', type: 'string', initialValue: 'Catatan teknis' }),
        defineField({ name: 'text', title: 'Teks', type: 'text', rows: 3, validation: (r) => r.required() }),
      ],
      preview: { select: { title: 'label', subtitle: 'text' } },
    }),
    defineArrayMember({
      name: 'dataTable',
      title: 'Tabel',
      type: 'object',
      fields: [
        defineField({ name: 'caption', title: 'Judul tabel', type: 'string' }),
        defineField({ name: 'header', title: 'Kepala kolom', type: 'array', of: [{ type: 'string' }] }),
        defineField({
          name: 'rows',
          title: 'Baris',
          type: 'array',
          of: [
            defineArrayMember({
              name: 'row',
              type: 'object',
              fields: [defineField({ name: 'cells', title: 'Sel', type: 'array', of: [{ type: 'string' }] })],
              preview: {
                select: { cells: 'cells' },
                prepare: ({ cells }: { cells?: string[] }) => ({ title: (cells ?? []).join(' | ') }),
              },
            }),
          ],
        }),
      ],
      preview: { select: { title: 'caption' }, prepare: ({ title }) => ({ title: title || 'Tabel' }) },
    }),
  ],
});
