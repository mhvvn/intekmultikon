/**
 * Data perusahaan yang dipakai di seluruh situs (header, footer, kontak, SEO).
 * Nilai bertanda TODO masih menunggu data resmi dari perusahaan.
 */
export const site = {
  name: 'Intekmultikon',
  legalName: 'PT. Indoteknik Multi Konsultan',
  tagline: 'Converting Your Vision',
  url: 'https://intekmultikon.com',
  description:
    'PT. Indoteknik Multi Konsultan (Intekmultikon), konsultan teknik ketenagalistrikan di Batam: studi kelayakan energi, perencanaan sistem tenaga listrik, mitigasi, dan pengawasan konstruksi.',
  footerBlurb:
    'Konsultan teknik ketenagalistrikan yang terpercaya, inovatif, dan berdampak nyata bagi pembangunan infrastruktur energi dan kawasan industri di Indonesia.',
  locale: 'id_ID',

  contact: {
    // TODO: ganti dengan email resmi perusahaan.
    email: '',
    emailPlaceholder: '[EMAIL RESMI]@intekmultikon.com',
    phoneDisplay: '+62 812 9042 6767',
    // TODO: pastikan nomor ini memang nomor WhatsApp resmi.
    whatsapp: '6281290426767',
    whatsappMessage: 'Halo Intekmultikon, saya ingin berkonsultasi tentang proyek kami.',
    address: 'Ruko Buana Central Park, Town House Lexington No 31-32, Tembesi, Kota Batam, Kepulauan Riau',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Ruko+Buana+Central+Park+Town+House+Lexington+Tembesi+Batam',
    hours: 'Senin–Jumat, 08.00–17.00 WIB',
  },

  // TODO: isi tautan media sosial resmi. Tautan kosong tidak ditampilkan.
  social: {
    linkedin: '',
    instagram: '',
    youtube: '',
  },

  nav: [
    { label: 'Beranda', href: '/' },
    { label: 'Layanan', href: '/layanan' },
    { label: 'Tentang', href: '/tentang' },
    { label: 'Proyek', href: '/proyek' },
    { label: 'Artikel', href: '/artikel' },
  ],

  standards: ['PUIL', 'SNI', 'IEC', 'IEEE'],
} as const;

export function whatsappUrl(message: string = site.contact.whatsappMessage): string {
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function contactEmail(): string {
  return site.contact.email || site.contact.emailPlaceholder;
}
