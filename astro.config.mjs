// @ts-check
import { defineConfig, envField } from 'astro/config';
import { loadEnv } from 'vite';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import sanity from '@sanity/astro';
import tailwindcss from '@tailwindcss/vite';

// Variabel .env dibaca di sini karena integrasi Sanity butuh projectId saat konfigurasi.
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const sanityProjectId = env.PUBLIC_SANITY_PROJECT_ID;
const sanityDataset = env.PUBLIC_SANITY_DATASET || 'production';

// Alamat situs untuk canonical, og:image, dan sitemap. Selama domain utama belum aktif,
// isi SITE_URL dengan alamat sementara (mis. https://intekmultikon.vercel.app).
const siteUrl = (env.SITE_URL || 'https://intekmultikon.com').replace(/\/+$/, '');
if (!/^https?:\/\/[^/]+$/.test(siteUrl)) {
  throw new Error(`SITE_URL harus berupa alamat asal saja, mis. https://intekmultikon.com (sekarang: "${siteUrl}")`);
}

// Studio di /admin hanya dipasang bila project Sanity sudah diatur.
// Tanpa itu situs tetap bisa di-build memakai data cadangan di src/data.
const sanityIntegrations = sanityProjectId
  ? [
      sanity({
        projectId: sanityProjectId,
        dataset: sanityDataset,
        apiVersion: '2025-01-01',
        useCdn: false,
        studioBasePath: '/admin',
        // Studio dirender statis (routing lewat #hash), jadi tidak ikut masuk bundle worker.
        studioRouterHistory: 'hash',
      }),
      react(),
    ]
  : [];

/**
 * Waktu ubah terakhir tiap halaman dari Sanity, untuk <lastmod> di sitemap, serta jumlah artikel
 * terbit. Halaman yang datanya bukan dari Sanity tidak diberi lastmod (lebih baik kosong daripada
 * tanggal yang keliru). Juga daftar proyek tanpa studi kasus: alamatnya hanya pengalihan ke /proyek,
 * jadi tidak dimasukkan ke sitemap. Mengembalikan null bila Sanity tidak bisa dicek.
 * @returns {Promise<{ articles: number, lastmod: Map<string, string>, thinProjects: Set<string> | null } | null>}
 */
async function fetchSanitySitemapData() {
  if (!sanityProjectId) return { articles: 0, lastmod: new Map(), thinProjects: null }; // data contoh lokal
  const query = `{
    "articles": *[_type == "article" && defined(publishedAt) && publishedAt <= now()]{ "slug": slug.current, _updatedAt },
    "projects": *[_type == "project" && defined(slug.current)]{ "slug": slug.current, _updatedAt, background, result, "scopeCount": count(scope) },
    "services": *[_type == "service" && defined(slug.current)]{ "slug": slug.current, _updatedAt }
  }`;
  const url = `https://${sanityProjectId}.api.sanity.io/v2025-01-01/data/query/${sanityDataset}?query=${encodeURIComponent(query)}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return null;
    const { result } = await res.json();
    /** @type {Map<string, string>} */
    const lastmod = new Map();
    /** @param {string} base @param {{ slug?: string, _updatedAt?: string }[]} docs */
    const add = (base, docs) => {
      let latest = '';
      for (const d of docs ?? []) {
        if (!d.slug || !d._updatedAt) continue;
        lastmod.set(`${base}/${d.slug}`, d._updatedAt);
        if (d._updatedAt > latest) latest = d._updatedAt;
      }
      if (latest) lastmod.set(base, latest);
    };
    add('/artikel', result.articles);
    add('/proyek', result.projects);
    add('/layanan', result.services);
    // Sama dengan hasCaseStudy() di src/lib/project.ts.
    /** @type {{ slug?: string, background?: string, result?: string, scopeCount?: number }[]} */
    const projects = result.projects ?? [];
    const thinProjects = new Set(
      projects
        .filter((d) => d.slug && !(d.background?.trim() || d.scopeCount || d.result?.trim()))
        .map((d) => /** @type {string} */ (d.slug)),
    );
    return { articles: result.articles?.length ?? 0, lastmod, thinProjects };
  } catch {
    return null;
  }
}
const sanitySitemap = await fetchSanitySitemapData();
// Selama belum ada artikel terbit, /artikel hanya berisi "Artikel segera hadir" (noindex).
const hideArticlesInSitemap = sanitySitemap?.articles === 0;

/** @param {string} page */
function sitemapFilter(page) {
  const path = new URL(page).pathname;
  if (path.startsWith('/admin')) return false;
  if (hideArticlesInSitemap && /^\/artikel(\/|$)/.test(path)) return false;
  const project = path.match(/^\/proyek\/([^/]+)$/)?.[1];
  if (project) {
    // Sanity tidak bisa dicek: lewati semua halaman proyek daripada memasukkan halaman pengalihan.
    if (!sanitySitemap) return false;
    if (sanitySitemap.thinProjects?.has(project)) return false;
  }
  return true;
}

/** @param {import('@astrojs/sitemap').SitemapItem} item */
function sitemapSerialize(item) {
  const path = new URL(item.url).pathname.replace(/\/$/, '') || '/';
  const date = sanitySitemap?.lastmod.get(path);
  return date ? { ...item, lastmod: date } : item;
}

export default defineConfig({
  site: siteUrl,
  trailingSlash: 'never',
  // Cloudflare Workers: halaman statis sebagai assets, /api/kontak di worker.
  // Foto dioptimasi saat build (Sharp), tanpa binding Cloudflare Images.
  adapter: cloudflare({ imageService: 'compile' }),
  // Situs tidak memakai session; tanpa ini adapter membuat KV namespace yang tidak terpakai.
  session: false,
  integrations: [sitemap({ filter: sitemapFilter, serialize: sitemapSerialize }), ...sanityIntegrations],
  vite: {
    plugins: [tailwindcss()],
  },
  env: {
    schema: {
      PUBLIC_SANITY_PROJECT_ID: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_SANITY_DATASET: envField.string({ context: 'client', access: 'public', default: 'production' }),
      // Penerima notifikasi formulir kontak. Harus alamat tujuan terverifikasi di Email Routing.
      // Boleh lebih dari satu, pisahkan dengan koma.
      CONTACT_TO_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Cloudflare Turnstile (anti-bot formulir kontak). Aktif bila keduanya diisi.
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
      TURNSTILE_SECRET_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
