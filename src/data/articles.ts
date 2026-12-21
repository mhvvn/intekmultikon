import type { Article, Author } from '../lib/types.ts';
import { callout, dataTable, h2, lead, p, quote } from '../lib/blocks.ts';

const arif: Author = {
  name: 'Ir. Arif Febriansyah Juwito, ST., M.Eng',
  role: 'Manajer Teknik',
  bio: 'Manajer Teknik. Fokus pada sistem tenaga listrik dan discrimination study.',
  initials: 'AF',
};
const tim: Author = { name: 'Tim Intekmultikon', initials: 'IM' };

const placeholderBody = (excerpt: string) => [
  lead(excerpt),
  p('Isi contoh. Artikel lengkap akan ditulis tim Intekmultikon lewat panel admin.'),
];

/** Data cadangan artikel. Semua bertanda [Contoh] sampai diganti artikel asli. */
export const articles: Article[] = [
  {
    slug: 'tahapan-iuptlu-kawasan-industri',
    title: '[Contoh] Tahapan Mendapatkan IUPTLU untuk Kawasan Industri',
    excerpt:
      'Dari penetapan wilayah usaha, penyusunan AKPTL, hingga rekomendasi gubernur: urutan dokumen dan instansi yang perlu Anda siapkan.',
    category: 'Regulasi & Perizinan',
    publishedAt: '2026-12-12',
    updatedAt: '2026-12-14',
    readingMinutes: 8,
    coverImage: { photo: 'towerTall', alt: 'Jaringan transmisi di kawasan industri saat senja', position: '50% 30%' },
    featured: true,
    tags: ['IUPTLU', 'WilayahUsaha', 'RUPTL'],
    author: arif,
    relatedService: { slug: 'studi-kelayakan-energi', title: 'Studi Kelayakan Energi' },
    body: [
      lead(
        'Kawasan industri yang ingin menjual listrik ke tenant memerlukan Izin Usaha Penyediaan Tenaga Listrik untuk Kepentingan Umum (IUPTLU). Prosesnya melibatkan beberapa dokumen dan instansi; artikel ini merangkum urutannya.',
      ),
      h2('Mengapa kawasan industri memerlukan IUPTLU'),
      p(
        'Isi contoh. Paragraf ini akan diganti teks artikel asli dari tim. Bagian ini menjelaskan dasar hukum dan kapan sebuah kawasan wajib memiliki izin usaha sendiri.',
      ),
      h2('Tahap 1: Penetapan wilayah usaha'),
      p(
        'Isi contoh. Pengembang mengajukan penetapan wilayah usaha dengan dukungan dokumen Analisa Kebutuhan Penyediaan Tenaga Listrik (AKPTL).',
      ),
      callout(
        'Catatan teknis',
        'Siapkan proyeksi beban minimal lima tahun dan rencana sumber pembangkitan sebelum menyusun AKPTL.',
      ),
      h2('Tahap 2: Rekomendasi gubernur'),
      p(
        'Isi contoh. Untuk wilayah tertentu, rekomendasi gubernur menjadi prasyarat sebelum pengajuan ke Kementerian ESDM.',
      ),
      dataTable(
        'Ringkasan dokumen per tahap (contoh)',
        ['Tahap', 'Dokumen utama', 'Instansi'],
        [
          ['Wilayah usaha', 'AKPTL, studi kelayakan', 'Kementerian ESDM'],
          ['Rekomendasi', 'Studi kelayakan usaha', 'Pemerintah provinsi'],
          ['RUPTL', 'Dokumen RUPTL', 'Kementerian ESDM'],
          ['IUPTLU', 'Berkas permohonan izin', 'Kementerian ESDM / OSS'],
        ],
      ),
      h2('Tahap 3: Pengesahan RUPTL'),
      p('Isi contoh. Rencana Usaha Penyediaan Tenaga Listrik menjadi acuan operasional pemegang izin.'),
      quote('Kunci kelancaran proses ada pada kelengkapan data teknis sejak awal.'),
      h2('Kesimpulan'),
      p('Isi contoh. Ringkasan langkah dan ajakan untuk berkonsultasi.'),
    ],
  },
  {
    slug: 'pentingnya-arc-flash-study-panel-mv-lv',
    title: '[Contoh] Mengapa Arc Flash Study Penting untuk Panel MV/LV',
    excerpt: 'Risiko, standar IEEE 1584, dan label peringatan yang wajib dipasang.',
    category: 'Sistem Tenaga Listrik',
    publishedAt: '2026-12-05',
    readingMinutes: 6,
    coverImage: { photo: 'switchgear', alt: 'Panel dan switchgear' },
    tags: ['ArcFlash', 'PUIL', 'K3'],
    author: arif,
    relatedService: { slug: 'perencanaan-sistem-tenaga-listrik', title: 'Perencanaan Sistem Tenaga Listrik' },
    body: placeholderBody('Risiko, standar IEEE 1584, dan label peringatan yang wajib dipasang.'),
  },
  {
    slug: 'peluang-plts-floating-kepulauan-riau',
    title: '[Contoh] Peluang PLTS Floating di Kepulauan Riau',
    excerpt: 'Potensi waduk, iradiasi, dan tantangan desain di lingkungan pesisir.',
    category: 'Energi Terbarukan',
    publishedAt: '2026-11-28',
    readingMinutes: 7,
    coverImage: { photo: 'solar', alt: 'Panel surya' },
    tags: ['PLTS'],
    author: tim,
    relatedService: { slug: 'studi-kelayakan-energi', title: 'Studi Kelayakan Energi' },
    body: placeholderBody('Potensi waduk, iradiasi, dan tantangan desain di lingkungan pesisir.'),
  },
  {
    slug: 'masalah-harmonisa-fasilitas-industri',
    title: '[Contoh] Mengenali Masalah Harmonisa di Fasilitas Industri',
    excerpt: 'Gejala, cara ukur, dan opsi mitigasi yang umum dipakai.',
    category: 'Power Quality & Mitigasi',
    publishedAt: '2026-11-20',
    readingMinutes: 5,
    coverImage: { photo: 'substation', alt: 'Gardu induk tegangan tinggi' },
    tags: ['Harmonisa'],
    author: tim,
    relatedService: { slug: 'mitigasi-sistem-ketenagalistrikan', title: 'Mitigasi Sistem Ketenagalistrikan' },
    body: placeholderBody('Gejala, cara ukur, dan opsi mitigasi yang umum dipakai.'),
  },
  {
    slug: 'memahami-ruptl-rukn-rued',
    title: '[Contoh] Memahami RUPTL, RUKN, dan RUED bagi Pengembang',
    excerpt: 'Bagaimana tiga dokumen ini memengaruhi rencana proyek Anda.',
    category: 'Regulasi & Perizinan',
    publishedAt: '2026-11-12',
    readingMinutes: 6,
    coverImage: { photo: 'tower', alt: 'Menara transmisi listrik' },
    tags: ['RUPTL', 'WilayahUsaha'],
    author: tim,
    relatedService: { slug: 'studi-kelayakan-energi', title: 'Studi Kelayakan Energi' },
    body: placeholderBody('Bagaimana tiga dokumen ini memengaruhi rencana proyek Anda.'),
  },
  {
    slug: 'checklist-slo-tegangan-menengah',
    title: '[Contoh] Checklist SLO untuk Instalasi Tegangan Menengah',
    excerpt: 'Dokumen dan pengujian yang diperiksa sebelum SLO terbit.',
    category: 'Standar & K3',
    publishedAt: '2026-11-04',
    readingMinutes: 4,
    coverImage: { photo: 'transformer', alt: 'Trafo daya di gardu induk' },
    tags: ['SLO', 'K3', 'PUIL'],
    author: tim,
    relatedService: { slug: 'pengawasan-konstruksi-instalasi', title: 'Pengawasan Konstruksi & Instalasi' },
    body: placeholderBody('Dokumen dan pengujian yang diperiksa sebelum SLO terbit.'),
  },
  {
    slug: 'pengujian-panel-project-tennet',
    title: '[Contoh] Intekmultikon Rampungkan Pengujian Panel Project Tennet',
    excerpt: 'Catatan singkat dari pekerjaan pengujian panel LV di Batam.',
    category: 'Kabar Perusahaan',
    publishedAt: '2026-10-28',
    readingMinutes: 3,
    coverImage: { photo: 'solar', alt: 'Panel surya' },
    tags: ['LoadFlow'],
    author: tim,
    body: placeholderBody('Catatan singkat dari pekerjaan pengujian panel LV di Batam.'),
  },
];

/** Urutan kategori di halaman Artikel. */
export const articleCategories = [
  'Regulasi & Perizinan',
  'Energi Terbarukan',
  'Sistem Tenaga Listrik',
  'Power Quality & Mitigasi',
  'Standar & K3',
  'Kabar Perusahaan',
];
