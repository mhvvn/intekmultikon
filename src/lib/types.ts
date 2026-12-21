import type { PortableTextBlock } from '@portabletext/types';
import type { SanityImage } from './sanity';

/** Nama foto lokal di src/assets/img (lihat src/data/images.ts). */
export type PhotoKey = 'tower' | 'towerTall' | 'solar' | 'switchgear' | 'substation' | 'transformer';

/**
 * Gambar konten: foto lokal (dioptimasi Astro) lewat `photo`,
 * atau gambar dari CDN Sanity lewat `url`.
 */
export interface SiteImage {
  photo?: PhotoKey;
  /** URL gambar siap pakai (mis. untuk og:image). */
  url?: string;
  /** Gambar asli dari Sanity, untuk membuat srcset di komponen Img. */
  sanity?: SanityImage;
  alt: string;
  /** Nilai CSS object-position, mis. "center 30%". */
  position?: string;
}

export type ProjectStatus = 'selesai' | 'berjalan';
export type ProjectSource = 'perusahaan' | 'tim';

export interface ServiceSummary {
  slug: string;
  title: string;
}

export interface Service extends ServiceSummary {
  order: number;
  /** Label singkat di kartu, mis. "Kajian". */
  tag: string;
  /** Label kategori proyek yang memakai layanan ini, mis. "Studi Kelayakan". */
  projectCategory: string;
  icon: 'chart' | 'bolt' | 'shield' | 'building';
  summary: string;
  heroDescription: string;
  highlights: string[];
  scope: { title: string; description?: string }[];
  headline?: string;
  intro?: string;
  whenNeeded?: string[];
  deliverables?: string;
  references?: string;
  duration?: string;
  process?: { title: string; description: string }[];
  faq?: { question: string; answer: string }[];
  heroImage?: SiteImage;
}

export interface Project {
  slug: string;
  title: string;
  year: number;
  client: string;
  category: string;
  status: ProjectStatus;
  source: ProjectSource;
  summary: string;
  location?: string;
  featured?: boolean;
  /** Angka besar di kartu unggulan Beranda, mis. "2 GW". */
  metric?: string;
  metricCaption?: string;
  cardImage?: SiteImage;
  heroImage?: SiteImage;
  background?: string;
  scope?: string[];
  gallery?: SiteImage[];
  result?: string;
  services?: ServiceSummary[];
  /** Ditampilkan selama narasi studi kasus belum lengkap. */
  draftNote?: string;
}

export interface Author {
  name: string;
  role?: string;
  bio?: string;
  initials: string;
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  updatedAt?: string;
  readingMinutes: number;
  coverImage: SiteImage;
  featured?: boolean;
  tags: string[];
  author?: Author;
  relatedService?: ServiceSummary;
  body: PortableTextBlock[];
  /** Judul subbagian untuk daftar isi, diambil dari heading h2 di body. */
  headings?: { id: string; text: string }[];
}
