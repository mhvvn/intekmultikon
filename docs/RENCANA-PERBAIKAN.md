# Rencana Perbaikan

Hasil audit keamanan, alur, dan performa per 21 Desember 2026. Centang item yang sudah selesai.

## Tahap 1: bisa dikerjakan tanpa akun tambahan

### Keamanan

- [x] **Escape JSON-LD.** `JSON.stringify` di `src/layouts/BaseLayout.astro` tidak meng-escape `<`, jadi judul atau ringkasan artikel dari Sanity yang berisi `</script>` bisa menyisipkan skrip. Ganti `<` menjadi `\u003c`.
- [x] **Header Content-Security-Policy** di `vercel.json`: `object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'`.
- [x] **Deteksi tautan eksternal** di `src/lib/portable-text.ts` memakai hostname URL, bukan `href.includes('intekmultikon.com')`.
- [ ] **Perbarui dependensi** dengan `npm audit fix` (tanpa `--force`, karena `--force` menurunkan Astro dan Sanity ke versi 5).
      _21 Des 2026: `npm audit fix` tidak mengubah apa pun. Paket rentan (`tar`, `path-to-regexp`, `js-yaml`, `svgo`, dll.) dikunci oleh `astro`, `@astrojs/vercel`, dan CLI `sanity`, dan semuanya alat build, bukan kode yang jalan di situs. Cek ulang setelah ketiga paket itu merilis versi baru._

### Alur

- [x] **Pesan galat formulir kontak.** Bila server membalas bukan JSON (403, 413, 504), tampilkan pesan yang sesuai, bukan "Koneksi bermasalah".
- [x] **`id` heading kembar** di artikel. Beri akhiran `-2`, `-3`, dan seterusnya supaya daftar isi melompat ke tempat yang benar.
- [x] **Halaman Artikel tidak meloncat saat dimuat.** Kartu di luar halaman pertama disembunyikan sejak dari server, bukan baru setelah JavaScript jalan.
- [x] **Rebuild terjadwal** lewat GitHub Actions setiap hari pukul 00.05 WIB (`.github/workflows/rebuild-terjadwal.yml`), supaya artikel yang dijadwalkan ikut terbit. Baru aktif setelah secret `VERCEL_DEPLOY_HOOK_URL` diisi (lihat Tahap 2).

### Performa

- [x] **Gambar Sanity responsif.** `src/components/Img.astro` menampilkan gambar Sanity dengan satu URL 1600px tanpa `srcset`, `width`, dan `height`. Buat `srcset` beberapa lebar dan ambil ukuran asli dari ID aset agar tata letak tidak bergeser.
- [x] **Foto lokal lebih ringan.** Kualitas WebP diturunkan ke 70; ukuran file turun sekitar 20–25% (mis. `transformer` 2000px: 818 KB → 653 KB).
- [x] **Preload font Inter** subset latin.

## Tahap 2: butuh akun atau kunci dari pemilik situs

Kode untuk Tahap 2 sudah siap dan aktif dengan sendirinya begitu variabelnya diisi di Vercel. Langkah lengkap ada di README.

- [ ] **Isi secret `VERCEL_DEPLOY_HOOK_URL`** di GitHub → Settings → Secrets and variables → Actions, berisi URL deploy hook dari Vercel. Mengaktifkan rebuild harian.
- [ ] **Isi `SITE_URL`** di Vercel dengan alamat `*.vercel.app` selama domain `intekmultikon.com` masih ditransfer. Setelah domain aktif, ganti ke `https://intekmultikon.com`.
- [ ] **Proteksi spam formulir: isi `PUBLIC_TURNSTILE_SITE_KEY` dan `TURNSTILE_SECRET_KEY`.**
      _Kode selesai (`src/lib/server/turnstile.ts`): widget di halaman Kontak, verifikasi di server, token di-reset setiap kiriman. Sudah diuji dengan kunci uji Cloudflare (lolos, gagal, tanpa token)._
- [ ] **Simpan setiap kiriman formulir: isi `SANITY_WRITE_TOKEN`.**
      _Kode selesai (`src/lib/server/submissions.ts`, skema "Pesan Masuk" di Studio). Kiriman disimpan dan dikirim lewat email bersamaan; cukup salah satu berhasil. Belum diuji dengan Sanity sungguhan: setelah token diisi, kirim pesan uji dan jalankan pengecekan privasi di README._
- [ ] **Aktifkan Sanity di produksi** (impor data contoh, CORS origins, `PUBLIC_SANITY_PROJECT_ID` di Vercel). Tanpa ini `/admin` tetap 404.
- [ ] **Verifikasi domain di Resend** setelah transfer `intekmultikon.com` selesai, supaya email formulir bisa terkirim.

## Tahap 3: pengembangan selanjutnya

- [ ] Pratinjau draf untuk editor (Sanity Presentation / visual editing).
- [ ] Halaman Artikel per nomor dan per kategori (mis. `/artikel/hal/2`), plus feed RSS.
- [ ] Tes: unit untuk `contactSchema` dan render Portable Text, Playwright untuk formulir kontak, Lighthouse CI.
- [ ] Vercel Speed Insights untuk mengukur kecepatan dari pengunjung sungguhan.
- [ ] Pertimbangkan memindahkan Studio ke `*.sanity.studio`, supaya React dan Sanity keluar dari build situs dan `/admin` tidak terbuka di domain utama.
