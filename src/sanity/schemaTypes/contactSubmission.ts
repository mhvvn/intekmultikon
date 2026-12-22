import { defineField, defineType } from 'sanity';

/**
 * Kiriman formulir kontak, dibuat oleh /api/kontak (bukan diketik editor).
 * Isi kiriman hanya bisa dibaca; tim cukup mengubah status dan catatan tindak lanjut.
 */
export const contactSubmission = defineType({
  name: 'contactSubmission',
  title: 'Pesan Masuk',
  type: 'document',
  fields: [
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      initialValue: 'baru',
      options: {
        list: [
          { title: 'Baru', value: 'baru' },
          { title: 'Sedang ditindaklanjuti', value: 'diproses' },
          { title: 'Selesai', value: 'selesai' },
          { title: 'Spam', value: 'spam' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({ name: 'catatan', title: 'Catatan tindak lanjut', type: 'text', rows: 3 }),
    defineField({ name: 'diterima', title: 'Diterima', type: 'datetime', readOnly: true }),
    defineField({ name: 'nama', title: 'Nama', type: 'string', readOnly: true }),
    defineField({ name: 'perusahaan', title: 'Perusahaan', type: 'string', readOnly: true }),
    defineField({ name: 'email', title: 'Email', type: 'string', readOnly: true }),
    defineField({ name: 'telepon', title: 'Telepon / WhatsApp', type: 'string', readOnly: true }),
    defineField({ name: 'layanan', title: 'Layanan', type: 'string', readOnly: true }),
    defineField({ name: 'pesan', title: 'Pesan', type: 'text', rows: 8, readOnly: true }),
  ],
  orderings: [{ title: 'Terbaru', name: 'diterimaDesc', by: [{ field: 'diterima', direction: 'desc' }] }],
  preview: {
    select: { nama: 'nama', perusahaan: 'perusahaan', layanan: 'layanan', status: 'status', diterima: 'diterima' },
    prepare: ({ nama, perusahaan, layanan, status, diterima }) => {
      const label: Record<string, string> = { baru: '● Baru', diproses: 'Diproses', selesai: 'Selesai', spam: 'Spam' };
      const tanggal = diterima ? new Date(diterima).toLocaleDateString('id-ID', { dateStyle: 'medium' }) : '';
      return {
        title: [nama, perusahaan].filter(Boolean).join(' — '),
        subtitle: [label[status] ?? status, layanan, tanggal].filter(Boolean).join(' · '),
      };
    },
  },
});
