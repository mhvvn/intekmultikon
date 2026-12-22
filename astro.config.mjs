// @ts-check
import { defineConfig, envField } from 'astro/config';
import { loadEnv } from 'vite';
import vercel from '@astrojs/vercel';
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
      }),
      react(),
    ]
  : [];

export default defineConfig({
  site: siteUrl,
  trailingSlash: 'never',
  adapter: vercel(),
  integrations: [sitemap({ filter: (page) => !page.includes('/admin') }), ...sanityIntegrations],
  vite: {
    plugins: [tailwindcss()],
  },
  env: {
    schema: {
      PUBLIC_SANITY_PROJECT_ID: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_SANITY_DATASET: envField.string({ context: 'client', access: 'public', default: 'production' }),
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Token Sanity berizin tulis, untuk menyimpan kiriman formulir kontak.
      SANITY_WRITE_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Cloudflare Turnstile (anti-bot formulir kontak). Aktif bila keduanya diisi.
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
      TURNSTILE_SECRET_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
