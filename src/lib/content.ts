/**
 * Satu pintu untuk mengambil konten. Bila Sanity sudah diatur, data diambil dari sana;
 * bila belum, dipakai data cadangan di src/data supaya situs tetap bisa di-build.
 */
import type { PortableTextBlock } from '@portabletext/types';
import { articles as fallbackArticles } from '@/data/articles';
import { projects as fallbackProjects } from '@/data/projects';
import { services as fallbackServices } from '@/data/services';
import { sanity, sanityImageUrl, type SanityImage } from './sanity';
import { headingsFrom, plainText } from './portable-text';
import type { Article, Author, Project, Service, ServiceSummary, SiteImage } from './types';

// ---------- Pemetaan dokumen Sanity ke tipe situs ----------

function image(img: SanityImage | null | undefined, width = 1600): SiteImage | undefined {
  if (!img?.asset) return undefined;
  const url = sanityImageUrl(img, width);
  if (!url) return undefined;
  const position = img.hotspot ? `${Math.round(img.hotspot.x * 100)}% ${Math.round(img.hotspot.y * 100)}%` : undefined;
  return { url, sanity: img, alt: img.alt ?? '', position };
}

const serviceRef = `{ "slug": slug.current, title }`;

const SERVICE_FIELDS = `
  "slug": slug.current, title, order, tag, projectCategory, icon, summary, heroDescription,
  highlights, scope[]{ title, description }, headline, intro, whenNeeded, deliverables,
  references, duration, process[]{ title, description }, faq[]{ question, answer }, heroImage
`;

const PROJECT_FIELDS = `
  "slug": slug.current, title, year, client, category, status, source, summary, location,
  featured, metric, metricCaption, cardImage, heroImage, background, scope, gallery, result,
  draftNote, "services": services[]->${serviceRef}
`;

const ARTICLE_FIELDS = `
  "slug": slug.current, title, excerpt, category, publishedAt, "updatedAt": _updatedAt,
  readingMinutes, coverImage, featured, tags, body,
  "author": author->{ name, role, bio, initials },
  "relatedService": relatedService->${serviceRef}
`;

type Raw<T> = Omit<T, 'heroImage' | 'cardImage' | 'gallery' | 'coverImage'> & {
  heroImage?: SanityImage;
  cardImage?: SanityImage;
  gallery?: SanityImage[];
  coverImage?: SanityImage;
};

function mapService(raw: Raw<Service>): Service {
  return { ...raw, heroImage: image(raw.heroImage) };
}

function mapProject(raw: Raw<Project>): Project {
  return {
    ...raw,
    cardImage: image(raw.cardImage, 900),
    heroImage: image(raw.heroImage),
    gallery: raw.gallery?.map((g) => image(g, 900)).filter((g): g is SiteImage => Boolean(g)),
    services: raw.services?.filter(Boolean) as ServiceSummary[] | undefined,
  };
}

function readingMinutes(body: PortableTextBlock[]): number {
  const words = plainText(body).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function mapArticle(raw: Raw<Article> & { author?: Author | null }): Article {
  const body = raw.body ?? [];
  return {
    ...raw,
    body,
    tags: raw.tags ?? [],
    author: raw.author ?? undefined,
    relatedService: raw.relatedService ?? undefined,
    readingMinutes: raw.readingMinutes || readingMinutes(body),
    coverImage: image(raw.coverImage) ?? { photo: 'tower', alt: '' },
  };
}

// ---------- Pengambilan data (di-cache selama satu build) ----------

/**
 * Artikel di src/data hanya contoh (judulnya bertanda [Contoh]), jadi dipakai saat pengembangan
 * lokal saja. Di build produksi tanpa Sanity tidak ada artikel, dan bagian Artikel disembunyikan.
 */
const sampleArticles = import.meta.env.DEV ? fallbackArticles : [];

const cache = new Map<string, Promise<unknown>>();
function once<T>(key: string, load: () => Promise<T>): Promise<T> {
  if (!cache.has(key)) cache.set(key, load());
  return cache.get(key) as Promise<T>;
}

export function getServices(): Promise<Service[]> {
  return once('services', async () => {
    if (!sanity) return [...fallbackServices].sort((a, b) => a.order - b.order);
    const raw = await sanity.fetch<Raw<Service>[]>(`*[_type == "service"] | order(order asc) { ${SERVICE_FIELDS} }`);
    return raw.map(mapService);
  });
}

export function getProjects(): Promise<Project[]> {
  return once('projects', async () => {
    if (!sanity) return [...fallbackProjects].sort((a, b) => b.year - a.year);
    const raw = await sanity.fetch<Raw<Project>[]>(
      `*[_type == "project"] | order(year desc, _createdAt desc) { ${PROJECT_FIELDS} }`,
    );
    return raw.map(mapProject);
  });
}

export function getArticles(): Promise<Article[]> {
  return once('articles', async () => {
    const list = sanity
      ? (
          await sanity.fetch<Raw<Article>[]>(
            `*[_type == "article" && defined(publishedAt) && publishedAt <= now()] | order(publishedAt desc) { ${ARTICLE_FIELDS} }`,
          )
        ).map(mapArticle)
      : [...sampleArticles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    return list.map((a) => ({ ...a, headings: headingsFrom(a.body) }));
  });
}

/** Ada artikel terbit? Bila tidak, tautan dan bagian Artikel tidak ditampilkan. */
export async function hasArticles(): Promise<boolean> {
  return (await getArticles()).length > 0;
}

/** Proyek yang memakai layanan tertentu, terbaru dulu. */
export async function getProjectsForService(slug: string, limit = 3): Promise<Project[]> {
  const projects = await getProjects();
  return projects.filter((p) => p.services?.some((s) => s.slug === slug)).slice(0, limit);
}
