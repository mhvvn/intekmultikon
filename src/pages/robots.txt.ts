/**
 * robots.txt dibangkitkan saat build supaya alamat sitemap ikut SITE_URL.
 * Di alamat sementara, perayapan tetap diizinkan agar mesin pencari bisa membaca
 * tag noindex di tiap halaman (halaman yang diblokir justru bisa terindeks tanpa isi).
 */
import type { APIRoute } from 'astro';
import { indexable, site } from '@/config/site';

export const GET: APIRoute = () => {
  const lines = [
    ...(indexable ? [] : [`# Alamat sementara: semua halaman diberi noindex sampai ${site.domain} aktif.`]),
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    '',
    `Sitemap: ${site.url}/sitemap-index.xml`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
