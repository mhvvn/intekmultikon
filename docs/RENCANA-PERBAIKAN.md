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

- [ ] **Isi secret `VERCEL_DEPLOY_HOOK_URL`** di GitHub → Settings → Secrets and variables → Actions, berisi URL deploy hook dari Vercel.
- [ ] **Proteksi spam formulir** dengan Cloudflare Turnstile (butuh site key dan secret key), atau aturan rate limit di Vercel Firewall untuk `/api/kontak`. Pembatas di memori yang sekarang tidak efektif di serverless.
- [ ] **Simpan setiap kiriman formulir** ke Sanity atau database, supaya calon klien tidak hilang bila email gagal terkirim (butuh token tulis Sanity).

## Tahap 3: pengembangan selanjutnya

- [ ] Pratinjau draf untuk editor (Sanity Presentation / visual editing).
- [ ] Halaman Artikel per nomor dan per kategori (mis. `/artikel/hal/2`), plus feed RSS.
- [ ] Tes: unit untuk `contactSchema` dan render Portable Text, Playwright untuk formulir kontak, Lighthouse CI.
- [ ] Vercel Speed Insights untuk mengukur kecepatan dari pengunjung sungguhan.
- [ ] Pertimbangkan memindahkan Studio ke `*.sanity.studio`, supaya React dan Sanity keluar dari build situs dan `/admin` tidak terbuka di domain utama.
