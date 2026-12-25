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
 * Jumlah artikel terbit di Sanity, atau null bila tidak bisa dicek. Dipakai untuk sitemap:
 * selama belum ada artikel, /artikel hanya berisi "Artikel segera hadir" (noindex).
 * @returns {Promise<number | null>}
 */
async function countPublishedArticles() {
  if (!sanityProjectId) return 0; // artikel contoh hanya untuk pengembangan lokal
  const query = 'count(*[_type == "article" && defined(publishedAt) && publishedAt <= now()])';
  const url = `https://${sanityProjectId}.api.sanity.io/v2025-01-01/data/query/${sanityDataset}?query=${encodeURIComponent(query)}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return null;
    const { result } = await res.json();
    return typeof result === 'number' ? result : null;
  } catch {
    return null;
  }
}
const hideArticlesInSitemap = (await countPublishedArticles()) === 0;

/** @param {string} page */
function sitemapFilter(page) {
  const path = new URL(page).pathname;
  if (path.startsWith('/admin')) return false;
  if (hideArticlesInSitemap && /^\/artikel(\/|$)/.test(path)) return false;
  return true;
}

export default defineConfig({
  site: siteUrl,
  trailingSlash: 'never',
  // Cloudflare Workers: halaman statis sebagai assets, /api/kontak di worker.
  // Foto dioptimasi saat build (Sharp), tanpa binding Cloudflare Images.
  adapter: cloudflare({ imageService: 'compile' }),
  // Situs tidak memakai session; tanpa ini adapter membuat KV namespace yang tidak terpakai.
  session: false,
  integrations: [sitemap({ filter: sitemapFilter }), ...sanityIntegrations],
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
