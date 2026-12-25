/**
 * Membuat file impor Sanity dari data cadangan di src/data (layanan, proyek, artikel, penulis).
 *
 *   npm run sanity:seed
 *   npx sanity dataset import sanity-seed.ndjson production
 *
 * Foto lokal ikut diunggah lewat penanda `_sanityAsset`. Jalankan ulang aman:
 * dokumen memakai _id tetap, jadi impor dengan `--replace` menimpa isi lama.
 *
 * Artikel di src/data hanya contoh (bertanda [Contoh]), jadi diimpor sebagai draf: terlihat
 * di Studio sebagai acuan format, tetapi tidak tayang di situs sampai diganti dan di-Publish.
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { articles } from '../src/data/articles.ts';
import { projects } from '../src/data/projects.ts';
import { services } from '../src/data/services.ts';
import type { Author, PhotoKey, SiteImage } from '../src/lib/types.ts';

const photoFiles: Record<PhotoKey, string> = {
  tower: 'tower.jpg',
  towerTall: 'tower-tall.jpg',
  solar: 'solar.jpg',
  switchgear: 'switchgear.jpg',
  substation: 'substation.jpg',
  transformer: 'transformer.jpg',
};

let keyCounter = 0;
const key = () => `s${(keyCounter++).toString(36)}`;

function image(img?: SiteImage) {
  if (!img?.photo) return undefined;
  const file = resolve('src/assets/img', photoFiles[img.photo]);
  return { _type: 'image', _sanityAsset: `image@${pathToFileURL(file).href}`, alt: img.alt };
}

const slug = (current: string) => ({ _type: 'slug', current });
const ref = (id: string) => ({ _type: 'reference', _ref: id, _key: key() });
const withKeys = <T extends object>(items?: T[]) => items?.map((i) => ({ _key: key(), ...i }));
const authorId = (a: Author) => `author-${a.initials.toLowerCase()}`;
const clean = (doc: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(doc).filter(([, v]) => v !== undefined));

const docs: Record<string, unknown>[] = [];

for (const s of services) {
  docs.push(
    clean({
      _id: `service-${s.slug}`,
      _type: 'service',
      title: s.title,
      slug: slug(s.slug),
      order: s.order,
      tag: s.tag,
      projectCategory: s.projectCategory,
      icon: s.icon,
      summary: s.summary,
      heroDescription: s.heroDescription,
      highlights: s.highlights,
      scope: withKeys(s.scope.map((i) => ({ _type: 'scopeItem', ...i }))),
      headline: s.headline,
      intro: s.intro,
      whenNeeded: s.whenNeeded,
      deliverables: s.deliverables,
      references: s.references,
      duration: s.duration,
      process: withKeys(s.process?.map((i) => ({ _type: 'step', ...i }))),
      faq: withKeys(s.faq?.map((i) => ({ _type: 'faqItem', ...i }))),
      heroImage: image(s.heroImage),
    }),
  );
}

for (const p of projects) {
  docs.push(
    clean({
      _id: `project-${p.slug}`,
      _type: 'project',
      title: p.title,
      slug: slug(p.slug),
      year: p.year,
      client: p.client,
      category: p.category,
      status: p.status,
      source: p.source,
      summary: p.summary,
      location: p.location,
      featured: p.featured ?? false,
      metric: p.metric,
      metricCaption: p.metricCaption,
      cardImage: image(p.cardImage),
      heroImage: image(p.heroImage),
      draftNote: p.draftNote,
      background: p.background,
      scope: p.scope,
      gallery: p.gallery?.map((g) => ({ _key: key(), ...image(g) })),
      result: p.result,
      services: p.services?.map((s) => ref(`service-${s.slug}`)),
    }),
  );
}

const authors = new Map<string, Author>();
for (const a of articles) if (a.author) authors.set(authorId(a.author), a.author);
for (const [id, a] of authors) {
  docs.push(clean({ _id: id, _type: 'author', name: a.name, initials: a.initials, role: a.role, bio: a.bio }));
}

for (const a of articles) {
  docs.push(
    clean({
      _id: `drafts.article-${a.slug}`,
      _type: 'article',
      title: a.title,
      slug: slug(a.slug),
      excerpt: a.excerpt,
      category: a.category,
      tags: a.tags,
      publishedAt: new Date(`${a.publishedAt}T08:00:00+07:00`).toISOString(),
      featured: a.featured ?? false,
      readingMinutes: a.readingMinutes,
      coverImage: image(a.coverImage),
      author: a.author ? { _type: 'reference', _ref: authorId(a.author) } : undefined,
      relatedService: a.relatedService ? { _type: 'reference', _ref: `service-${a.relatedService.slug}` } : undefined,
      body: a.body,
    }),
  );
}

const out = resolve('sanity-seed.ndjson');
writeFileSync(out, docs.map((d) => JSON.stringify(d)).join('\n') + '\n');
console.log(`${docs.length} dokumen ditulis ke ${out}`);
console.log('Lanjutkan dengan: npx sanity dataset import sanity-seed.ndjson production --replace');
