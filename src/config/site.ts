/**
 * Data perusahaan yang dipakai di seluruh situs (header, footer, kontak, SEO).
 * Nilai bertanda TODO masih menunggu data resmi dari perusahaan.
 */
export const site = {
  name: 'Intekmultikon',
  legalName: 'PT. Indoteknik Multi Konsultan',
  tagline: 'Converting Your Vision',
  /** Alamat situs saat ini, dari SITE_URL (lihat astro.config.mjs). Tanpa garis miring di akhir. */
  url: import.meta.env.SITE.replace(/\/+$/, ''),
  /** Domain utama. Situs hanya boleh diindeks mesin pencari bila dibuka di domain ini. */
  domain: 'intekmultikon.com',
  /** Deskripsi meta bawaan (beranda). Maksimal ±155 karakter supaya tidak terpotong di Google. */
  description:
    'Konsultan teknik ketenagalistrikan di Batam: studi kelayakan energi, perencanaan sistem tenaga listrik, mitigasi, dan pengawasan konstruksi.',
  footerBlurb:
    'Konsultan teknik ketenagalistrikan yang terpercaya, inovatif, dan berdampak nyata bagi pembangunan infrastruktur energi dan kawasan industri di Indonesia.',
  locale: 'id_ID',
  /**
   * Tahun berdiri, mis. '2019'. Tampil sebagai angka di Beranda bila sudah diisi.
   * TODO: isi dengan tahun berdiri resmi (lihat akta pendirian).
   */
  foundedYear: '',

  contact: {
    // Diteruskan ke Gmail perusahaan lewat Cloudflare Email Routing.
    email: 'info@intekmultikon.com',
    emailPlaceholder: '[EMAIL RESMI]@intekmultikon.com',
    /** Pengirim email notifikasi formulir. Harus sama dengan FORM_SENDER di cloudflare.config.ts. */
    formSender: 'web@intekmultikon.com',
    phoneDisplay: '+62 812 9042 6767',
    // TODO: pastikan nomor ini memang nomor WhatsApp resmi.
    whatsapp: '6281290426767',
    whatsappMessage: 'Halo Intekmultikon, saya ingin berkonsultasi tentang proyek kami.',
    address: 'Ruko Buana Central Park, Town House Lexington No 31-32, Tembesi, Kota Batam, Kepulauan Riau',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Ruko+Buana+Central+Park+Town+House+Lexington+Tembesi+Batam',
    /**
     * Titik pada peta di halaman Kontak (Google Maps tertanam, tanpa API key). Bisa berupa alamat
     * atau koordinat "lat,lng". Koordinat lebih tepat: di Google Maps klik kanan titik kantor,
     * lalu klik angka koordinat yang muncul untuk menyalinnya.
     */
    // TODO: ganti dengan koordinat kantor; alamat ini menampilkan area Buana Central Park tanpa pin.
    mapsEmbedQuery: 'Ruko Buana Central Park, Tembesi, Batam',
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

/** Host milik situs: domain utama, subdomainnya, dan alamat yang sedang dipakai (SITE_URL). */
export function isOwnHost(host: string): boolean {
  const h = host.toLowerCase();
  return h === site.domain || h.endsWith(`.${site.domain}`) || h === new URL(site.url).hostname;
}

/**
 * Boleh diindeks mesin pencari hanya bila SITE_URL adalah domain utama (atau www-nya).
 * Di alamat lain seperti *.workers.dev, semua halaman diberi noindex.
 */
export const indexable = [site.domain, `www.${site.domain}`].includes(new URL(site.url).hostname);

export function whatsappUrl(message: string = site.contact.whatsappMessage): string {
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function contactEmail(): string {
  return site.contact.email || site.contact.emailPlaceholder;
}
