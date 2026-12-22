# Website Intekmultikon

Situs company profile PT. Indoteknik Multi Konsultan (Intekmultikon).

| Bagian          | Teknologi                                                                 |
| --------------- | ------------------------------------------------------------------------- |
| Framework       | [Astro 7](https://astro.build) — halaman statis, JS hanya bila perlu      |
| Styling         | [Tailwind CSS 4](https://tailwindcss.com) dengan token warna brand        |
| CMS / admin     | [Sanity](https://www.sanity.io), Studio tertanam di `/admin`              |
| Formulir kontak | Endpoint sendiri `/api/kontak` → email lewat [Resend](https://resend.com) |
| Hosting         | Vercel (halaman statis + satu fungsi serverless)                          |

## Mulai

Butuh Node.js 22.12 atau lebih baru (disarankan 24).

```bash
npm install
cp .env.example .env    # isi bila sudah punya akun Sanity / Resend
npm run dev             # http://localhost:4321
```

Tanpa `.env` pun situs berjalan: konten diambil dari data contoh di `src/data/`, panel `/admin` tidak aktif, dan formulir kontak hanya mencetak isinya di terminal.

| Perintah              | Fungsi                                                   |
| --------------------- | -------------------------------------------------------- |
| `npm run dev`         | Server pengembangan                                      |
| `npm run build`       | Build produksi (ke `dist/` dan `.vercel/output/`)        |
| `npm run preview`     | Pratinjau hasil build                                    |
| `npm run check`       | Cek tipe TypeScript & Astro                              |
| `npm run format`      | Rapikan kode dengan Prettier                             |
| `npm run sanity:seed` | Buat `sanity-seed.ndjson` dari data contoh untuk diimpor |

## Struktur

```
src/
  pages/                 → setiap file = satu URL
    index.astro            /
    layanan/index.astro    /layanan
    layanan/[slug].astro   /layanan/<slug>     (dibuat per layanan)
    proyek/…               /proyek, /proyek/<slug>
    artikel/…              /artikel, /artikel/<slug>
    tentang.astro, kontak.astro, 404.astro
    api/kontak.ts          POST /api/kontak     (fungsi serverless)
  layouts/BaseLayout.astro → <head>, SEO, Open Graph, JSON-LD, footer
  components/            → Header (SiteNav), PageHero, kartu, tombol, dll.
  lib/
    content.ts           → ambil konten: Sanity bila diatur, data contoh bila tidak
    sanity.ts            → klien & URL gambar Sanity
    portable-text.ts     → ubah isi artikel (Portable Text) ke HTML
    contact.ts           → validasi formulir kontak
  data/                  → data contoh/cadangan + isi halaman Tentang (company.ts)
  config/site.ts         → nama, kontak, WhatsApp, media sosial, menu
  sanity/schemaTypes/    → struktur konten di panel admin
  styles/global.css      → Tailwind + token warna (navy, crimson, gold, mist)
  assets/                → foto & logo (dioptimasi otomatis ke WebP)
public/                  → file apa adanya (favicon, robots.txt)
sanity.config.ts         → konfigurasi Studio
tools/sanity-seed.ts     → pembuat file impor Sanity
```

**Warna brand** dipakai lewat nama, bukan kode hex: `bg-navy`, `text-crimson`, `border-gold`, `bg-mist` (plus `navy-dark`, `crimson-dark` untuk hover). Ubah di `src/styles/global.css` bila brand berubah.

## Menyiapkan Sanity (sekali saja)

1. Buat project di <https://www.sanity.io/manage> (paket gratis cukup). Catat **Project ID**, buat dataset `production` (visibilitas _public_).
2. Isi `PUBLIC_SANITY_PROJECT_ID` dan `PUBLIC_SANITY_DATASET` di `.env`.
3. Di Sanity → **API → CORS origins**, tambahkan `http://localhost:4321` dan `https://intekmultikon.com` dengan opsi **Allow credentials**.
4. Pindahkan data contoh ke Sanity:
   ```bash
   npx sanity login
   npm run sanity:seed
   npx sanity dataset import sanity-seed.ndjson production --replace
   ```
5. Buka `http://localhost:4321/admin`, login, lalu undang editor lewat Sanity → **Members**.

### Agar artikel baru langsung tayang

Situs dibangun statis, jadi setiap perubahan konten perlu build ulang:

1. Vercel → Project → **Settings → Git → Deploy Hooks** → buat hook untuk branch `main`, salin URL-nya.
2. Sanity → **API → Webhooks** → tambah webhook ke URL tadi, trigger _Create, Update, Delete_, filter `_type in ["article", "project", "service", "author"]`.

Setelah itu, setiap kali editor menekan **Publish**, situs diperbarui dalam ±1–2 menit.

> Artikel dengan tanggal terbit di masa depan baru muncul pada build pertama setelah tanggal itu.

## Menyiapkan formulir kontak (Resend)

1. Daftar di <https://resend.com>, verifikasi domain `intekmultikon.com` (tambah record DNS yang diminta).
2. Buat API key, lalu isi di `.env` / Vercel:
   - `RESEND_API_KEY`
   - `CONTACT_TO_EMAIL` — penerima, boleh beberapa dipisah koma
   - `CONTACT_FROM_EMAIL` — mis. `Website Intekmultikon <web@intekmultikon.com>`

Formulir tetap bisa dipakai tanpa Resend selama penyimpanan ke Sanity (di bawah) aktif, dan sebaliknya. Kiriman dianggap berhasil bila salah satu jalur berhasil.

### Menyimpan kiriman ke Sanity (Pesan Masuk)

Supaya calon klien tidak hilang bila email gagal terkirim, setiap kiriman bisa disimpan di Sanity dan dibaca di `/admin` → **Pesan Masuk**.

1. Sanity → **API → Tokens** → **Add API token**, izin **Editor**. Salin tokennya.
2. Isi `SANITY_WRITE_TOKEN` di `.env` / Vercel. Token ini rahasia: hanya dipakai di server.
3. Kirim satu pesan uji lewat formulir, lalu cek di `/admin` → **Pesan Masuk**.
4. Pastikan kiriman tidak bisa dibaca publik (dataset `production` bersifat publik). Hasilnya harus `"result":[]`:
   ```bash
   curl -s "https://<PROJECT_ID>.api.sanity.io/v2025-01-01/data/query/production?query=*%5B_type%3D%3D%22contactSubmission%22%5D"
   ```
   Kiriman disimpan dengan ID berawalan `kontak.`; dokumen yang ID-nya mengandung titik hanya bisa dibaca dengan token.

### Proteksi spam (Cloudflare Turnstile)

Bawaan: kolom jebakan tersembunyi (honeypot), batas waktu pengisian minimum, dan batas 5 kiriman per 10 menit per IP. Batas per IP itu disimpan di memori fungsi serverless, jadi tidak bisa diandalkan. Untuk perlindungan yang sungguhan, pasang Turnstile:

1. Cloudflare → **Turnstile** → **Add widget**. Tambahkan hostname situs (alamat `*.vercel.app` selama domain belum aktif, lalu `intekmultikon.com`) dan mode **Managed**.
2. Isi `PUBLIC_TURNSTILE_SITE_KEY` dan `TURNSTILE_SECRET_KEY` di Vercel, lalu redeploy. Site key dibaca saat build, jadi perlu deploy ulang.
3. Widget muncul di atas tombol **Kirim Pesan**. Kiriman tanpa token sah ditolak di server.

Untuk menguji di komputer sendiri, pakai kunci uji Cloudflare: site key `1x00000000000000000000AA` dengan secret `1x0000000000000000000000000000000AA` (selalu lolos) atau `2x0000000000000000000000000000000AA` (selalu gagal).

## Deploy ke Vercel

1. Vercel → **Add New → Project** → pilih repository ini. Preset **Astro** terdeteksi otomatis.
2. Isi Environment Variables seperti di `.env.example`.
3. Deploy. Pasang domain di **Settings → Domains**.
   - Selama domain belum aktif, isi `SITE_URL` dengan alamat `*.vercel.app`. Pratinjau saat tautan dibagikan, canonical, dan sitemap akan memakai alamat itu, dan semua halaman diberi `noindex`.
   - Setelah domain aktif, ubah `SITE_URL` menjadi `https://intekmultikon.com` (atau kosongkan), lalu redeploy. `noindex` hilang dengan sendirinya.
4. Setelah deploy pertama, cek header keamanan dari `vercel.json`:
   ```bash
   curl -sI https://intekmultikon.com | grep -i -E "x-frame|x-content|referrer|permissions"
   ```

GitHub Actions (`.github/workflows/ci.yml`) menjalankan format check, type check, dan build di setiap push/PR.

## Yang masih perlu dilengkapi

Data dari perusahaan (cari `TODO` di kode):

- [ ] Email resmi — `src/config/site.ts` (`contact.email`)
- [ ] Pastikan nomor WhatsApp resmi — `src/config/site.ts` (`contact.whatsapp`)
- [ ] Tautan LinkedIn / Instagram / YouTube — `src/config/site.ts` (`social`)
- [ ] Nomor NIB, SBU, sertifikat, asosiasi — `src/data/company.ts` (`legal`)
- [ ] Artikel asli pengganti artikel bertanda `[Contoh]`
- [ ] Narasi studi kasus proyek (baru Panbil yang punya draf), foto proyek dan foto tim
- [ ] Deskripsi singkat 3 layanan selain Studi Kelayakan (saat ini draf dari developer)
- [ ] Sumber tiap proyek (perusahaan / tim) — sementara semua "perusahaan"
- [ ] Halaman Kebijakan Privasi (formulir mengumpulkan data pribadi; disarankan sesuai UU PDP)

Pengembangan lanjutan yang disarankan:

- [ ] Peta Google Maps tersemat di halaman Kontak
- [ ] Analytics (mis. Vercel Web Analytics atau Plausible)
- [ ] Buletin email (desain lama punya kotak berlangganan; dihapus karena belum ada layanannya)
- [ ] Isi halaman Tentang (tim, legalitas) dipindah ke Sanity bila sering berubah
