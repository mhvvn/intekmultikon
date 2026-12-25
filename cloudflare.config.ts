/**
 * Konfigurasi Cloudflare Workers untuk situs ini. Dibaca oleh @astrojs/cloudflare saat
 * build dan oleh `cf deploy` saat deploy. Halaman situs tetap dibangun statis dan dilayani
 * sebagai static assets; worker hanya menjalankan /api/kontak.
 */
import { bindings, defineConfig } from 'cf/config';

/** Alamat pengirim email notifikasi formulir. Harus sama dengan `site.contact.formSender`. */
const FORM_SENDER = 'web@intekmultikon.com';

export default defineConfig(() => ({
  worker: {
    name: 'intekmultikon-web',
    compatibilityDate: '2026-12-01',
    compatibilityFlags: ['nodejs_compat'],
    // Domain dipasang otomatis saat deploy. Hapus dulu record DNS lama untuk domain ini
    // (mis. A/CNAME ke Vercel), karena Cloudflare menolak custom domain yang sudah punya record.
    domains: ['intekmultikon.com'],
    assets: {
      // Astro membangun /tentang/index.html; layani di /tentang (tanpa garis miring di akhir).
      htmlHandling: 'drop-trailing-slash',
    },
    env: {
      // Pesan Masuk dari formulir kontak: database D1 `intekmultikon-pesan`.
      // Dirujuk dengan ID (bukan nama) supaya sama dengan konfigurasi yang disimpan dashboard;
      // bila berbeda, `cf deploy` membatalkan upload karena dianggap konflik.
      DB: bindings.d1({ id: '6749d07c-b5eb-4044-8194-836cd79c9174' }),
      // Kirim notifikasi formulir ke alamat tujuan yang sudah diverifikasi di Email Routing.
      EMAIL: bindings.sendEmail({ allowedSenderAddresses: [FORM_SENDER] }),
      // Maks. 3 kiriman per menit per alamat IP, dihitung per lokasi Cloudflare.
      // (scope: 'global' hanya tersedia untuk akun Enterprise; deploy ditolak bila dipakai.)
      KONTAK_LIMITER: bindings.rateLimit({ namespace: '1001', simple: { limit: 3, period: 60 } }),
    },
    observability: { enabled: true },
  },
}));
