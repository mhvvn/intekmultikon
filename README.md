# Website Intekmultikon

Situs company profile PT. Indoteknik Multi Konsultan (Intekmultikon).

| Bagian          | Teknologi                                                                   |
| --------------- | --------------------------------------------------------------------------- |
| Framework       | [Astro 7](https://astro.build) — halaman statis, JS hanya bila perlu        |
| Styling         | [Tailwind CSS 4](https://tailwindcss.com) dengan token warna brand          |
| CMS / admin     | [Sanity](https://www.sanity.io), Studio tertanam di `/admin`                |
| Formulir kontak | `/api/kontak` → simpan ke Cloudflare D1 + notifikasi lewat Cloudflare Email |
| Hosting         | Cloudflare Workers (halaman statis sebagai assets + satu worker)            |
| Email domain    | Cloudflare Email Routing (`…@intekmultikon.com` diteruskan ke kotak masuk)  |

## Mulai

Butuh Node.js 22.19 atau lebih baru (disarankan 24, lihat `.node-version`).

```bash
npm install
cp .env.example .env    # isi bila sudah punya akun Sanity
npm run dev             # http://localhost:4321
```

Tanpa `.env` pun situs berjalan: konten diambil dari data contoh di `src/data/` dan panel `/admin` tidak aktif. Artikel contoh (bertanda `[Contoh]`) hanya tampil di `npm run dev`; build produksi tanpa Sanity menyembunyikan menu, bagian, dan sitemap Artikel, dan `/artikel` menampilkan "Artikel segera hadir" dengan `noindex`. `npm run dev` menjalankan runtime Cloudflare secara lokal, jadi formulir kontak benar-benar menyimpan ke D1 lokal (`.cloudflare/state/`) dan email uji ditulis ke `.cloudflare/tmp/email/`, tidak dikirim.

| Perintah              | Fungsi                                                   |
| --------------------- | -------------------------------------------------------- |
| `npm run dev`         | Server pengembangan                                      |
| `npm run build`       | Build produksi (ke `.cloudflare/output/`)                |
| `npm run deploy`      | Build lalu deploy ke Cloudflare (butuh `cf auth login`)  |
| `npm run preview`     | Pratinjau hasil build                                    |
| `npm run check`       | Cek tipe TypeScript & Astro                              |
| `npm test`            | Tes unit (Vitest): validasi formulir dan render artikel  |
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
    api/kontak.ts          POST /api/kontak     (jalan di Cloudflare Worker)
    robots.txt.ts          /robots.txt         (ikut SITE_URL)
  layouts/BaseLayout.astro → <head>, SEO, Open Graph, JSON-LD, footer
  components/            → Header (SiteNav), PageHero, kartu, tombol, dll.
  lib/
    content.ts           → ambil konten: Sanity bila diatur, data contoh bila tidak
    sanity.ts            → klien & URL gambar Sanity
    portable-text.ts     → ubah isi artikel (Portable Text) ke HTML
    contact.ts           → validasi formulir kontak
    server/              → khusus /api/kontak: binding Cloudflare, D1, Turnstile
  data/                  → data contoh/cadangan + isi halaman Tentang (company.ts)
  config/site.ts         → nama, kontak, WhatsApp, media sosial, menu
  sanity/schemaTypes/    → struktur konten di panel admin
  styles/global.css      → Tailwind + token warna (navy, crimson, crimson-light, mist)
  assets/                → foto & logo (dioptimasi otomatis ke WebP)
public/                  → file apa adanya (favicon, _headers untuk header keamanan & cache)
cloudflare.config.ts     → nama Worker, domain, binding D1 / email / rate limit
sanity.config.ts         → konfigurasi Studio
tools/sanity-seed.ts     → pembuat file impor Sanity
```

**Warna brand** dipakai lewat nama, bukan kode hex: `bg-navy`, `text-crimson`, `bg-mist` (plus `navy-dark`, `crimson-dark` untuk hover). Untuk teks atau angka di atas latar navy pakai `text-crimson-light`, karena merah merek terlalu gelap di navy (kontras ±2:1). Ubah di `src/styles/global.css` bila brand berubah.

## Menyiapkan Sanity (sekali saja)

1. Buat project di <https://www.sanity.io/manage> (paket gratis cukup). Catat **Project ID**, buat dataset `production` (visibilitas _public_).
2. Isi `PUBLIC_SANITY_PROJECT_ID` dan `PUBLIC_SANITY_DATASET` di `.env`.
3. Di Sanity → **API → CORS origins**, tambahkan `http://localhost:4321` dan `https://intekmultikon.com` dengan opsi **Allow credentials**.
4. Isi `PUBLIC_SANITY_PROJECT_ID` dan `PUBLIC_SANITY_DATASET` juga sebagai **build variable** di Cloudflare (lihat [Deploy](#deploy-ke-cloudflare-workers)). **Impor data dulu (langkah 5)**, karena build dengan dataset kosong menghasilkan situs tanpa layanan, proyek, dan artikel.
5. Pindahkan data contoh ke Sanity:
   ```bash
   npx sanity login
   npm run sanity:seed
   npx sanity dataset import sanity-seed.ndjson production --replace
   ```
   Layanan, proyek, dan penulis langsung terbit. Artikel `[Contoh]` masuk sebagai **draf**: terlihat di Studio sebagai acuan format, tetapi tidak tayang sampai isinya diganti dan di-**Publish** (atau hapus saja).
6. Buka `http://localhost:4321/admin`, login, lalu undang editor lewat Sanity → **Members**.

### Agar artikel baru langsung tayang

Situs dibangun statis, jadi setiap perubahan konten perlu build ulang:

1. Cloudflare → **Workers & Pages** → `intekmultikon-web` → **Settings → Builds → Deploy Hooks** → buat hook untuk branch `main`, salin URL-nya.
2. Sanity → **API → Webhooks** → tambah webhook ke URL tadi, trigger _Create, Update, Delete_, filter `_type in ["article", "project", "service", "author"]`.

Setelah itu, setiap kali editor menekan **Publish**, situs diperbarui dalam ±1–2 menit.

Artikel dengan tanggal terbit di masa depan muncul lewat rebuild harian pukul 00.05 WIB (`.github/workflows/rebuild-terjadwal.yml`). Isi URL deploy hook yang sama sebagai secret `CLOUDFLARE_DEPLOY_HOOK_URL` di GitHub → **Settings → Secrets and variables → Actions**.

## Email @intekmultikon.com (Cloudflare Email Routing)

Email Routing hanya **menerima** email di domain dan meneruskannya ke kotak masuk yang sudah ada (Gmail, dll.). Untuk membalas _dari_ alamat `@intekmultikon.com` dibutuhkan layanan lain (mis. Google Workspace atau Zoho Mail).

1. Cloudflare → domain `intekmultikon.com` → **Email → Email Routing** → **Enable**. Cloudflare menambahkan record MX, SPF, dan DKIM sendiri. Bila ada record MX lama, hapus dulu sesuai petunjuknya.
2. **Destination addresses** → tambahkan kotak masuk tujuan, lalu klik tautan verifikasi yang dikirim ke sana.
3. **Routing rules** → buat alamat, mis. `info@intekmultikon.com` → teruskan ke alamat tujuan tadi. Ulangi untuk alamat lain bila perlu.
4. Isi email resmi di `src/config/site.ts` (`contact.email`) supaya tampil di situs.

## Formulir kontak

Setiap kiriman **disimpan ke D1** dan **dikirim sebagai email notifikasi** secara bersamaan. Kiriman dianggap berhasil bila salah satunya berhasil, jadi calon klien tidak hilang walau email bermasalah.

- **D1** (`intekmultikon-pesan`) dibuat otomatis saat deploy pertama, dan tabel `pesan_masuk` dibuat sendiri saat kiriman pertama. Isinya tidak bisa dibaca publik.
- **Email notifikasi** dikirim dari `web@intekmultikon.com` lewat binding `EMAIL`. Penerimanya diatur di secret `CONTACT_TO_EMAIL` (boleh beberapa, pisahkan koma) dan **harus alamat tujuan yang sudah diverifikasi** di Email Routing langkah 2. Tombol _Balas_ di email langsung mengarah ke pengirim formulir.
- **Rate limit**: maks. 3 kiriman per menit per IP lewat binding `KONTAK_LIMITER`, ditambah kolom jebakan (honeypot) dan batas waktu pengisian minimum.

**Membaca pesan masuk:** Cloudflare → **Storage & Databases → D1** → `intekmultikon-pesan` → **Console**:

```sql
SELECT diterima, nama, perusahaan, email, telepon, layanan, pesan, status FROM pesan_masuk ORDER BY diterima DESC LIMIT 50;
-- tandai sudah ditindaklanjuti:
UPDATE pesan_masuk SET status = 'selesai', catatan = 'Sudah ditelepon' WHERE email = 'alamat@pengirim.com';
```

### Proteksi spam (Cloudflare Turnstile)

Rate limit dan honeypot di atas menyaring sebagian besar spam. Untuk bot yang lebih canggih, pasang Turnstile:

1. Cloudflare → **Turnstile** → **Add widget**, hostname `intekmultikon.com`, mode **Managed**.
2. Isi `PUBLIC_TURNSTILE_SITE_KEY` sebagai **build variable** dan `TURNSTILE_SECRET_KEY` sebagai **secret** Worker, lalu deploy ulang (site key dibaca saat build).
3. Widget muncul di atas tombol **Kirim Pesan**. Kiriman tanpa token sah ditolak di server.

Untuk menguji di komputer sendiri, pakai kunci uji Cloudflare: site key `1x00000000000000000000AA` dengan secret `1x0000000000000000000000000000000AA` (selalu lolos) atau `2x0000000000000000000000000000000AA` (selalu gagal).

## Deploy ke Cloudflare Workers

Situs dibangun statis lalu dilayani sebagai static assets; hanya `/api/kontak` yang dijalankan worker. Konfigurasinya ada di `cloudflare.config.ts`.

> Panduan langkah demi langkah untuk deploy pertama dan Email Routing: [`docs/PANDUAN-DEPLOY.md`](docs/PANDUAN-DEPLOY.md).

**Sebelum deploy pertama:** hapus record DNS lama untuk `intekmultikon.com` (mis. A/CNAME ke Vercel) di Cloudflare → **DNS**. Custom domain dipasang otomatis saat deploy dan ditolak bila hostname itu masih punya record.

1. Cloudflare → **Workers & Pages → Create → Import a repository** → pilih repository ini.
   - Build command: `npm run build`
   - Deploy command: `npx cf deploy --prebuilt`
2. **Build variables** (dibaca saat build): `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET`, `PUBLIC_TURNSTILE_SITE_KEY`. `SITE_URL` cukup dikosongkan karena domain utama sudah aktif.
3. Setelah deploy pertama, Worker `intekmultikon-web` → **Settings → Variables and Secrets** → tambah sebagai **Secret**: `CONTACT_TO_EMAIL`, `TURNSTILE_SECRET_KEY`.
4. **www → domain utama:** Cloudflare → domain → **Rules → Redirect Rules → Templates → Redirect from WWW to root**. Ikuti petunjuknya untuk menambah record `www` yang di-proxy.
5. Cek header keamanan:
   ```bash
   curl -sI https://intekmultikon.com | grep -i -E "content-security|x-frame|x-content|referrer|permissions|strict-transport"
   ```

Deploy manual dari komputer sendiri: `npx cf auth login` sekali, lalu `npm run deploy`. Untuk mengecek tanpa mengunggah: `npx cf deploy --prebuilt --dry-run`.

GitHub Actions (`.github/workflows/ci.yml`) menjalankan format check, type check, dan build di setiap push/PR.

## Yang masih perlu dilengkapi

Data dari perusahaan (cari `TODO` di kode):

- [x] Email resmi — `src/config/site.ts` (`contact.email`)
- [ ] Pastikan nomor WhatsApp resmi — `src/config/site.ts` (`contact.whatsapp`)
- [ ] Tautan LinkedIn / Instagram / YouTube — `src/config/site.ts` (`social`)
- [ ] Nomor NIB, SBU, sertifikat, asosiasi — `src/data/company.ts` (`legal`). Nomor kosong tidak ditampilkan; bagian Legalitas muncul setelah minimal satu nomor diisi.
- [ ] Artikel asli pengganti artikel bertanda `[Contoh]` (lewat Sanity; bagian Artikel otomatis muncul setelah ada artikel terbit)
- [ ] Narasi studi kasus proyek (baru Panbil yang punya draf), foto proyek dan foto tim
- [ ] Deskripsi singkat 3 layanan selain Studi Kelayakan (saat ini draf dari developer)
- [ ] Sumber tiap proyek (perusahaan / tim) — sementara semua "perusahaan"
- [ ] Halaman Kebijakan Privasi (formulir mengumpulkan data pribadi; disarankan sesuai UU PDP)

Pengembangan lanjutan yang disarankan:

- [ ] Peta Google Maps tersemat di halaman Kontak
- [ ] Analytics (mis. Cloudflare Web Analytics, gratis dan tanpa cookie)
- [ ] Buletin email (desain lama punya kotak berlangganan; dihapus karena belum ada layanannya)
- [ ] Isi halaman Tentang (tim, legalitas) dipindah ke Sanity bila sering berubah
