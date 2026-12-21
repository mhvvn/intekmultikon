import type { Service } from '../lib/types.ts';

/**
 * Data cadangan layanan. Dipakai selama Sanity belum diatur, dan sebagai isi awal
 * saat mengimpor ke Sanity (npm run sanity:seed).
 */
export const services: Service[] = [
  {
    slug: 'studi-kelayakan-energi',
    order: 1,
    title: 'Studi Kelayakan Energi',
    tag: 'Kajian',
    projectCategory: 'Studi Kelayakan',
    icon: 'chart',
    summary:
      'Analisis aspek teknis, ekonomi, regulasi, lingkungan, dan risiko proyek untuk keputusan investasi yang terukur, termasuk NPV/IRR/Payback, AMDAL/UKL-UPL, dan kepatuhan IUPTL.',
    heroDescription:
      'Kajian teknis, ekonomi, regulasi, lingkungan, dan risiko untuk keputusan investasi proyek ketenagalistrikan yang terukur.',
    highlights: ['Kajian teknis & finansial (NPV, IRR)', 'Kajian regulasi & lingkungan', 'Proyeksi beban & tarif'],
    scope: [
      { title: 'Studi teknis & kelayakan sistem', description: 'Pembangkit fosil dan EBT.' },
      { title: 'Evakuasi daya', description: 'Jalur penyaluran ke jaringan.' },
      { title: 'Kajian finansial', description: 'NPV, IRR, dan payback period.' },
      { title: 'Kajian regulasi', description: 'IUPTL, wilayah usaha, RUPTL.' },
      { title: 'Kajian sosial & lingkungan', description: 'AMDAL atau UKL-UPL.' },
      { title: 'Analisa risiko', description: 'Teknis, finansial, dan operasional.' },
      { title: 'Proyeksi beban', description: 'Kebutuhan dan kapasitas pembangkitan.' },
      { title: 'Tarif tenaga listrik', description: 'Perhitungan dan skenario tarif.' },
      { title: 'Potensi energi & cuaca', description: 'Data iradiasi, debit, dan iklim.' },
    ],
    headline: 'Dasar keputusan investasi yang terukur',
    intro:
      'Analisis komprehensif atas aspek teknis, ekonomi, regulasi, lingkungan, dan risiko proyek. Hasil kajian mencakup proyeksi NPV, IRR, dan payback period, pemenuhan AMDAL atau UKL-UPL, serta kajian kepatuhan IUPTL.',
    whenNeeded: [
      'Merencanakan pembangkit baru, fosil maupun energi terbarukan',
      'Mengajukan penetapan wilayah usaha atau IUPTLU',
      'Membutuhkan rekomendasi gubernur untuk usaha penyediaan tenaga listrik',
      'Menilai lokasi alternatif sebelum investasi',
    ],
    deliverables: 'Laporan studi kelayakan, dokumen AKPTL, bahan presentasi',
    references: 'PUIL, SNI, IEC, IEEE, RUPTL, RUKN',
    duration: '[Estimasi menunggu data perusahaan]',
    process: [
      { title: 'Kick-off', description: 'Lingkup, jadwal, dan daftar data.' },
      { title: 'Survei lokasi', description: 'Pengumpulan data lapangan.' },
      { title: 'Kajian', description: 'Teknis, finansial, dan regulasi.' },
      { title: 'Draf & diskusi', description: 'Presentasi temuan awal.' },
      { title: 'Serah terima', description: 'Laporan final dan rekomendasi.' },
    ],
    faq: [
      {
        question: 'Data apa yang perlu disiapkan klien?',
        answer:
          'Data beban, rencana lokasi, dokumen legalitas, dan data teknis yang sudah ada. Daftar lengkap kami kirim saat kick-off.',
      },
      {
        question: 'Apakah termasuk pendampingan ke Kementerian ESDM?',
        answer: 'Bisa, sesuai lingkup yang disepakati.',
      },
      {
        question: 'Apakah bisa untuk proyek energi terbarukan?',
        answer: 'Ya, termasuk PLTS, PLTS floating, dan PLT mikrohidro.',
      },
    ],
    heroImage: { photo: 'solar', alt: '', position: 'center 35%' },
  },
  {
    slug: 'perencanaan-sistem-tenaga-listrik',
    order: 2,
    title: 'Perencanaan Sistem Tenaga Listrik',
    tag: 'Perencanaan',
    projectCategory: 'Perencanaan Sistem',
    icon: 'bolt',
    summary:
      'Perencanaan teknis yang mengintegrasikan studi aliran daya, hubung singkat, dan relai koordinasi, mencakup desain jaringan, pemilihan peralatan, dan optimasi efisiensi.',
    heroDescription:
      'Studi aliran daya, hubung singkat, relai koordinasi, dan arc flash untuk sistem tenaga listrik yang andal dan aman.',
    highlights: ['Load flow & short circuit', 'Relay koordinasi & arc flash', 'Integrasi energi terbarukan'],
    scope: [
      { title: 'Load flow analysis' },
      { title: 'Short circuit calculation' },
      { title: 'Relay koordinasi' },
      { title: 'Arc flash study (panel MV/LV)' },
      { title: 'Integrasi energi terbarukan' },
      { title: 'Engineering estimate' },
    ],
    heroImage: { photo: 'switchgear', alt: '', position: 'center 35%' },
  },
  {
    slug: 'mitigasi-sistem-ketenagalistrikan',
    order: 3,
    title: 'Mitigasi Sistem Ketenagalistrikan',
    tag: 'Riksa Uji',
    projectCategory: 'Mitigasi & Pengujian',
    icon: 'shield',
    summary: 'Riksa uji dan solusi untuk permasalahan pada sistem ketenagalistrikan dan industri.',
    heroDescription:
      'Pengukuran, pengujian, dan rekomendasi perbaikan untuk masalah power quality dan keandalan instalasi listrik.',
    highlights: ['Pengukuran parameter real time', 'Pengujian peralatan listrik', 'Rekomendasi perbaikan operasi'],
    scope: [
      { title: 'Pengukuran parameter kelistrikan secara real time' },
      { title: 'Pengujian peralatan listrik' },
      { title: 'Rekomendasi perbaikan operasional' },
    ],
    heroImage: { photo: 'substation', alt: '', position: 'center 35%' },
  },
  {
    slug: 'pengawasan-konstruksi-instalasi',
    order: 4,
    title: 'Pengawasan Konstruksi & Instalasi',
    tag: 'Konstruksi',
    projectCategory: 'Pengawasan Konstruksi',
    icon: 'building',
    summary:
      'Manajemen dan pengawasan teknis konstruksi instalasi ketenagalistrikan agar sesuai gambar rencana, spesifikasi, dan standar PUIL, SNI, IEC, IEEE.',
    heroDescription: 'Supervisi lapangan, QA/QC, pengujian, dan komisioning agar instalasi sesuai rencana dan standar.',
    highlights: ['Supervisi lapangan & QA/QC', 'Pengujian & komisioning', 'Dokumentasi as-built & K3'],
    scope: [
      { title: 'Supervisi lapangan' },
      { title: 'Quality control & QA' },
      { title: 'Pengujian & komisioning' },
      { title: 'Dokumentasi as-built' },
      { title: 'Manajemen keselamatan (K3)' },
    ],
    heroImage: { photo: 'transformer', alt: '', position: 'center 35%' },
  },
];

/** Alur kerja umum di halaman Layanan. */
export const generalProcess = [
  { title: 'Kick-off', description: 'Penyamaan lingkup, jadwal, dan data yang dibutuhkan.' },
  { title: 'Survei & Data', description: 'Kunjungan lapangan, pengukuran, dan pengumpulan dokumen.' },
  { title: 'Analisis', description: 'Perhitungan, simulasi, dan kajian sesuai standar.' },
  { title: 'Draf & Diskusi', description: 'Presentasi temuan dan penyempurnaan bersama klien.' },
  { title: 'Serah Terima', description: 'Laporan final, rekomendasi, dan pendampingan lanjutan.' },
];
