import { defineField, defineType } from 'sanity';

const imageWithAlt = (name: string, title: string, group: string, description?: string) =>
  defineField({
    name,
    title,
    description,
    group,
    type: 'image',
    options: { hotspot: true },
    fields: [defineField({ name: 'alt', title: 'Teks alternatif', type: 'string' })],
  });

export const project = defineType({
  name: 'project',
  title: 'Proyek',
  type: 'document',
  groups: [
    { name: 'utama', title: 'Utama', default: true },
    { name: 'studi', title: 'Studi kasus' },
    { name: 'beranda', title: 'Tampilan Beranda' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Nama proyek',
      type: 'string',
      group: 'utama',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Alamat (slug)',
      type: 'slug',
      group: 'utama',
      options: { source: 'title', maxLength: 80 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'year',
      title: 'Tahun',
      type: 'number',
      group: 'utama',
      validation: (r) => r.required().integer().min(2000).max(2100),
    }),
    defineField({ name: 'client', title: 'Klien', type: 'string', group: 'utama', validation: (r) => r.required() }),
    defineField({
      name: 'category',
      title: 'Kategori layanan',
      type: 'string',
      group: 'utama',
      options: {
        list: ['Studi Kelayakan', 'Perencanaan Sistem', 'Mitigasi & Pengujian', 'Pengawasan Konstruksi'],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'services',
      title: 'Layanan yang digunakan',
      type: 'array',
      group: 'utama',
      of: [{ type: 'reference', to: [{ type: 'service' }] }],
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      group: 'utama',
      options: {
        list: [
          { title: 'Selesai', value: 'selesai' },
          { title: 'Berjalan', value: 'berjalan' },
        ],
        layout: 'radio',
      },
      initialValue: 'selesai',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'source',
      title: 'Sumber pengalaman',
      type: 'string',
      group: 'utama',
      options: {
        list: [
          { title: 'Pengalaman perusahaan', value: 'perusahaan' },
          { title: 'Pengalaman tim', value: 'tim' },
        ],
        layout: 'radio',
      },
      initialValue: 'perusahaan',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'summary',
      title: 'Ringkasan',
      type: 'text',
      rows: 2,
      group: 'utama',
      validation: (r) => r.required().max(200),
    }),
    defineField({ name: 'location', title: 'Lokasi', type: 'string', group: 'utama' }),
    imageWithAlt('heroImage', 'Foto latar halaman detail', 'utama'),
    defineField({
      name: 'draftNote',
      title: 'Catatan draf',
      description: 'Ditampilkan di atas studi kasus selama narasinya belum lengkap. Kosongkan bila sudah final.',
      type: 'text',
      rows: 2,
      group: 'studi',
    }),
    defineField({ name: 'background', title: 'Latar belakang', type: 'text', rows: 5, group: 'studi' }),
    defineField({ name: 'scope', title: 'Lingkup pekerjaan', type: 'array', of: [{ type: 'string' }], group: 'studi' }),
    defineField({
      name: 'gallery',
      title: 'Galeri',
      type: 'array',
      group: 'studi',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [defineField({ name: 'alt', title: 'Teks alternatif', type: 'string' })],
        },
      ],
    }),
    defineField({ name: 'result', title: 'Hasil', type: 'text', rows: 3, group: 'studi' }),
    defineField({
      name: 'featured',
      title: 'Tampilkan di Beranda',
      type: 'boolean',
      group: 'beranda',
      initialValue: false,
    }),
    defineField({
      name: 'metric',
      title: 'Angka besar',
      description: 'Mis. "2 GW".',
      type: 'string',
      group: 'beranda',
    }),
    defineField({ name: 'metricCaption', title: 'Keterangan angka', type: 'string', group: 'beranda' }),
    imageWithAlt('cardImage', 'Foto kartu', 'beranda', 'Bila diisi, menggantikan angka besar di kartu Beranda.'),
  ],
  orderings: [{ title: 'Tahun terbaru', name: 'yearDesc', by: [{ field: 'year', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', client: 'client', year: 'year', media: 'heroImage' },
    prepare: ({ title, client, year, media }) => ({ title, subtitle: `${year ?? ''} · ${client ?? ''}`, media }),
  },
});
