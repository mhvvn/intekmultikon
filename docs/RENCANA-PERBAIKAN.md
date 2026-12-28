# Rencana Perbaikan

Hasil audit keamanan, alur, dan performa per 21 Desember 2026. Centang item yang sudah selesai.

## Tahap 1: bisa dikerjakan tanpa akun tambahan

### Keamanan

- [x] **Escape JSON-LD.** `JSON.stringify` di `src/layouts/BaseLayout.astro` tidak meng-escape `<`, jadi judul atau ringkasan artikel dari Sanity yang berisi `</script>` bisa menyisipkan skrip. Ganti `<` menjadi `\u003c`.
- [x] **Header Content-Security-Policy** (kini di `public/_headers`): `object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'`.
- [x] **Deteksi tautan eksternal** di `src/lib/portable-text.ts` memakai hostname URL, bukan `href.includes('intekmultikon.com')`.
- [ ] **Perbarui dependensi** dengan `npm audit fix` (tanpa `--force`, karena `--force` menurunkan Astro dan Sanity ke versi 5).
      _21 Des 2026: `npm audit fix` tidak mengubah apa pun. Paket rentan dikunci oleh dependensi induknya, dan semuanya alat build, bukan kode yang jalan di situs._
      _24 Des 2026: setelah pindah ke Cloudflare, `tar` dan `path-to-regexp` (dari adapter Vercel) hilang. Tersisa 23 temuan (4 high: `css-select`/`domutils` lewat `svgo` milik Astro, `js-yaml`/`smol-toml` lewat CLI Sanity). Cek ulang setelah `astro` dan `sanity` merilis versi baru._

### Alur

- [x] **Pesan galat formulir kontak.** Bila server membalas bukan JSON (403, 413, 504), tampilkan pesan yang sesuai, bukan "Koneksi bermasalah".
- [x] **`id` heading kembar** di artikel. Beri akhiran `-2`, `-3`, dan seterusnya supaya daftar isi melompat ke tempat yang benar.
- [x] **Halaman Artikel tidak meloncat saat dimuat.** Kartu di luar halaman pertama disembunyikan sejak dari server, bukan baru setelah JavaScript jalan.
- [x] **Rebuild terjadwal** lewat GitHub Actions setiap hari pukul 00.05 WIB (`.github/workflows/rebuild-terjadwal.yml`), supaya artikel yang dijadwalkan ikut terbit. Baru aktif setelah secret `CLOUDFLARE_DEPLOY_HOOK_URL` diisi (lihat Tahap 2).

### Performa

- [x] **Gambar Sanity responsif.** `src/components/Img.astro` menampilkan gambar Sanity dengan satu URL 1600px tanpa `srcset`, `width`, dan `height`. Buat `srcset` beberapa lebar dan ambil ukuran asli dari ID aset agar tata letak tidak bergeser.
- [x] **Foto lokal lebih ringan.** Kualitas WebP diturunkan ke 70; ukuran file turun sekitar 20–25% (mis. `transformer` 2000px: 818 KB → 653 KB).
- [x] **Preload font Inter** subset latin.

## Tahap 2: pindah ke Cloudflare dan pengaturan akun

24 Des 2026: hosting pindah dari Vercel ke Cloudflare Workers karena DNS `intekmultikon.com` kini dikelola Cloudflare. Langkah lengkap ada di README.

### Kode (selesai)

- [x] **Adapter Cloudflare** (`@astrojs/cloudflare` 15) dan `cloudflare.config.ts`: halaman statis sebagai assets, hanya `/api/kontak` di worker (±170 KB gzip). Header keamanan dipindah dari `vercel.json` ke `public/_headers`, plus HSTS.
- [x] **Pesan Masuk di D1** (`src/lib/server/pesan.ts`) menggantikan penyimpanan ke Sanity. D1 tertutup dari publik, jadi pengecekan privasi dataset Sanity tidak diperlukan lagi.
- [x] **Notifikasi lewat Cloudflare Email** (binding `EMAIL`) menggantikan Resend. Tidak perlu akun atau API key tambahan.
- [x] **Rate limit sungguhan** lewat binding `KONTAK_LIMITER` (3 kiriman/menit/IP, dihitung per lokasi Cloudflare) menggantikan pembatas di memori.
- [x] **Turnstile** (`src/lib/server/turnstile.ts`): widget, verifikasi di server, reset token. Diuji dengan kunci uji Cloudflare.
- [x] Diuji di runtime Cloudflare lokal: 3 kiriman tersimpan di D1 dan terkirim ke binding email, kiriman ke-4 ditolak (429). `cf deploy --prebuilt --dry-run` lolos dengan semua binding terbaca.

### Pengaturan di Cloudflare dan layanan lain (pemilik situs)

- [x] **Hapus record DNS lama** untuk `intekmultikon.com` (mis. ke Vercel) sebelum deploy pertama.
- [x] **Hubungkan repository di Workers Builds** (build `npm run build`, deploy `npx cf deploy --prebuilt`) dan isi build variables.
- [x] **Sambungan Git di Workers Builds**: peringatan _disconnected from your Git account_ ternyata tidak berpengaruh; merge ke `main` tetap memicu deploy.
- [x] **Email Routing**: aktif, Gmail tujuan terverifikasi, `info@intekmultikon.com` diteruskan ke Gmail. Secret runtime `CONTACT_TO_EMAIL` terisi dan notifikasi formulir sudah masuk; `contact.email` diisi `info@intekmultikon.com`.
- [ ] **Alamat `web@intekmultikon.com`** di Email Routing (Send to an email → Gmail tujuan), untuk menangkap balasan nyasar dan bounce notifikasi formulir.
- [x] **DMARC**: record TXT `_dmarc` = `v=DMARC1; p=none; rua=mailto:info@intekmultikon.com` (langkah B5 di `docs/PANDUAN-DEPLOY.md`). Tetap `p=none` selama email dikirim lewat server Gmail.
- [ ] **Kirim email sebagai `@intekmultikon.com` dari Gmail** (Bagian D di `docs/PANDUAN-DEPLOY.md`): alamat di Email Routing, App Password, "Kirim email sebagai" lewat `smtp.gmail.com`, SPF ditambah `include:_spf.google.com`. Keputusan: cara gratis ini dulu; pindah ke SMTP Cloudflare Email Service (Workers Paid) bila volume email atau jumlah pengguna bertambah.
- [x] **Minimum TLS Version 1.2** di SSL/TLS → Edge Certificates.
- [x] **Builds for Preview branches dimatikan**: build pratinjau gagal karena perintah deploy bawaannya tidak membaca `cloudflare.config.ts`, dan Preview URLs memang tidak aktif.
- [x] **Redirect www → domain utama** lewat Redirect Rules (record `www` AAAA `100::` proxied) dan **Always Use HTTPS** aktif.
- [x] **Turnstile**: widget `intekmultikon.com` aktif; `PUBLIC_TURNSTILE_SITE_KEY` (build) dan `TURNSTILE_SECRET_KEY` (secret) terpasang. Diuji 28 Des 2026: kiriman asli masuk email, kiriman tanpa token ditolak 403.
- [x] **Aktifkan Sanity di produksi**: data contoh diimpor (artikel sebagai draf), CORS origins, build variables `PUBLIC_SANITY_*`; login `/admin` berhasil.
- [ ] **Deploy hook**: hook Workers Builds dan webhook Sanity terpasang dan teruji (Publish memicu build). Tinggal secret GitHub `CLOUDFLARE_DEPLOY_HOOK_URL` untuk rebuild harian, belum dikonfirmasi.
- [x] **Matikan project Vercel** setelah situs di Cloudflare berjalan normal.

## Konten yang belum final

- [x] **Artikel contoh disembunyikan di produksi.** Artikel `[Contoh]` hanya dipakai saat `npm run dev`. Tanpa artikel terbit, menu, tombol cari, bagian beranda, dan tautan footer Artikel tidak tampil; `/artikel` menampilkan "Artikel segera hadir" dengan `noindex` dan keluar dari sitemap. Semuanya muncul otomatis setelah Sanity aktif dan ada artikel terbit.
- [x] **Legalitas** hanya menampilkan dokumen yang nomornya sudah diisi di `src/data/company.ts`; bila semuanya kosong, bagian ini disembunyikan.
- [ ] Data dari perusahaan: nomor legalitas, kepastian nomor WhatsApp, media sosial, foto tim dan proyek (daftar lengkap di README → _Data dari perusahaan_).

## Tahap 3: pengembangan selanjutnya

- [ ] Pratinjau draf untuk editor (Sanity Presentation / visual editing).
- [ ] Halaman Artikel per nomor dan per kategori (mis. `/artikel/hal/2`), plus feed RSS.
- [x] Tes unit (Vitest, `tests/`): `contactSchema` dan render Portable Text (id heading, escape HTML, tautan eksternal, tautan `javascript:`). Dijalankan di CI.
- [ ] Tes lanjutan: Playwright untuk alur formulir kontak, Lighthouse CI.
- [ ] Cloudflare Web Analytics untuk mengukur kunjungan dan kecepatan dari pengunjung sungguhan (gratis, tanpa cookie).
- [ ] Pertimbangkan memindahkan Studio ke `*.sanity.studio`, supaya React dan Sanity keluar dari build situs dan `/admin` tidak terbuka di domain utama.
