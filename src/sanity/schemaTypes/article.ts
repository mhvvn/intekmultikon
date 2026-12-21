import { defineField, defineType } from 'sanity';

export const author = defineType({
  name: 'author',
  title: 'Penulis',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Nama lengkap', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'initials', title: 'Inisial', type: 'string', validation: (r) => r.required().max(3) }),
    defineField({ name: 'role', title: 'Jabatan', type: 'string' }),
    defineField({ name: 'bio', title: 'Bio singkat', type: 'text', rows: 2 }),
  ],
  preview: { select: { title: 'name', subtitle: 'role' } },
});

export const article = defineType({
  name: 'article',
  title: 'Artikel',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Judul', type: 'string', validation: (r) => r.required().max(120) }),
    defineField({
      name: 'slug',
      title: 'Alamat (slug)',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'excerpt',
      title: 'Ringkasan',
      description: 'Tampil di kartu artikel dan hasil pencarian Google.',
      type: 'text',
      rows: 2,
      validation: (r) => r.required().max(200),
    }),
    defineField({
      name: 'category',
      title: 'Kategori',
      type: 'string',
      options: {
        list: [
          'Regulasi & Perizinan',
          'Energi Terbarukan',
          'Sistem Tenaga Listrik',
          'Power Quality & Mitigasi',
          'Standar & K3',
          'Kabar Perusahaan',
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'tags', title: 'Tag', type: 'array', of: [{ type: 'string' }], options: { layout: 'tags' } }),
    defineField({
      name: 'publishedAt',
      title: 'Tanggal terbit',
      description: 'Artikel baru tampil di situs setelah tanggal ini dan setelah situs dibangun ulang.',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      validation: (r) => r.required(),
    }),
    defineField({ name: 'author', title: 'Penulis', type: 'reference', to: [{ type: 'author' }] }),
    defineField({
      name: 'coverImage',
      title: 'Foto sampul',
      type: 'image',
      options: { hotspot: true },
      fields: [defineField({ name: 'alt', title: 'Teks alternatif', type: 'string' })],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'featured',
      title: 'Jadikan artikel utama',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({ name: 'relatedService', title: 'Layanan terkait', type: 'reference', to: [{ type: 'service' }] }),
    defineField({
      name: 'readingMinutes',
      title: 'Lama baca (menit)',
      description: 'Kosongkan untuk dihitung otomatis.',
      type: 'number',
    }),
    defineField({ name: 'body', title: 'Isi artikel', type: 'blockContent', validation: (r) => r.required() }),
  ],
  orderings: [{ title: 'Terbaru', name: 'publishedDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', category: 'category', media: 'coverImage', date: 'publishedAt' },
    prepare: ({ title, category, media, date }) => ({
      title,
      subtitle: [category, date?.slice(0, 10)].filter(Boolean).join(' · '),
      media,
    }),
  },
});
