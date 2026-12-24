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
      // Pesan Masuk dari formulir kontak. Dibuat otomatis saat deploy pertama.
      DB: bindings.d1({ name: 'intekmultikon-pesan' }),
      // Kirim notifikasi formulir ke alamat tujuan yang sudah diverifikasi di Email Routing.
      EMAIL: bindings.sendEmail({ allowedSenderAddresses: [FORM_SENDER] }),
      // Maks. 3 kiriman per menit per alamat IP, dihitung di seluruh lokasi Cloudflare.
      KONTAK_LIMITER: bindings.rateLimit({ namespace: '1001', simple: { limit: 3, period: 60 }, scope: 'global' }),
    },
    observability: { enabled: true },
  },
}));
