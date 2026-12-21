# Website Intekmultikon

Situs company profile PT. Indoteknik Multi Konsultan (Intekmultikon). Situs ini statis: HTML dan CSS biasa, tanpa framework dan tanpa langkah build. Halaman-halamannya dibuat dari desain canvas "Intekmultikon website — wireframe & UI".

## Struktur

```
index.html                                   → /
layanan.html                                 → /layanan
layanan/studi-kelayakan-energi.html          → /layanan/studi-kelayakan-energi
tentang.html                                 → /tentang
proyek.html                                  → /proyek
proyek/wilayah-usaha-panbil.html             → /proyek/wilayah-usaha-panbil
artikel.html                                 → /artikel
artikel/tahapan-iuptlu-kawasan-industri.html → /artikel/tahapan-iuptlu-kawasan-industri
kontak.html                                  → /kontak
404.html                                     → halaman "tidak ditemukan"
assets/img/                                  → foto (CC0 / domain publik, lihat docs/SUMBER-FOTO.md)
assets/logo/                                 → logo putih (header), logo berwarna (footer), favicon
vercel.json                                  → URL tanpa .html, cache aset, header keamanan
robots.txt, sitemap.xml                      → untuk mesin pencari
```

`README.md` dan folder `docs/` tidak ikut di-deploy (lihat `.vercelignore`).

## Deploy ke Vercel

### Cara 1: lewat GitHub (disarankan)
1. Unggah folder ini ke sebuah repository GitHub.
2. Buka vercel.com → **Add New… → Project** → pilih repository tersebut.
3. Pengaturan:
   - **Framework Preset:** Other
   - **Build Command:** kosongkan
   - **Output Directory:** kosongkan (folder utama)
4. Klik **Deploy**. Setiap push ke branch utama akan otomatis men-deploy ulang.

### Cara 2: lewat Vercel CLI
```bash
npm i -g vercel
```
```bash
vercel
```
```bash
vercel --prod
```

### Domain
Domain di `sitemap.xml`, `robots.txt`, dan tag `canonical`/`og:image` di setiap halaman memakai `https://intekmultikon.com`. Kalau domainnya berbeda, ganti semua kemunculan `https://intekmultikon.com`. Pasang domain di Vercel lewat **Project → Settings → Domains**.

## Mencoba di komputer sendiri
Halaman memakai alamat absolut (`/assets/...`, `/layanan`), jadi buka lewat server lokal, bukan dengan klik dua kali file:
```bash
npx serve .
```
Lalu buka http://localhost:3000.

## Yang belum berfungsi (masih tampilan)
- **Formulir Kontak** belum mengirim ke mana pun. Perlu layanan form (mis. Formspree, Web3Forms) atau fungsi serverless.
- **Tombol WhatsApp** masih mengarah ke halaman Kontak. Ganti dengan `https://wa.me/62…` setelah nomor resmi dipastikan.
- **Kotak cari, filter proyek, filter kategori, dan nomor halaman artikel** belum aktif.
- **Halaman detail** baru ada satu contoh untuk tiap jenis (layanan, proyek, artikel). Kartu lain sementara mengarah ke contoh tersebut.
- **Menu di ponsel:** di Beranda menu disembunyikan, di halaman lain menu turun menjadi dua baris. Perlu tombol menu (hamburger).
- **Panel admin** tidak ikut di-deploy karena butuh backend dan login. Tautan ke admin diarahkan ke Beranda.
- Data bertanda `[EMAIL RESMI]`, `[Nomor menunggu dokumen]`, dan artikel bertanda `[Contoh]` masih placeholder.

## Membuat ulang halaman dari canvas
Kalau desain di canvas berubah, unduh file `project/*.dc.html` dari canvas ke sebuah folder, lalu jalankan:
```bash
node tools/build-from-canvas.mjs <folder-canvas> <folder-aset> .
```
Skrip ini hanya menulis ulang sembilan file halaman. `vercel.json`, aset, `404.html`, dan file lain tidak disentuh. Foto dan logo dipetakan dari ID upload canvas ke `assets/` di bagian `BLOBS` pada skrip.
