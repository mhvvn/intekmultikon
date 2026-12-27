# Panduan Deploy ke Cloudflare dan Email Routing

Langkah demi langkah memindahkan situs ke Cloudflare Workers, lalu menyiapkan email `@intekmultikon.com` yang diteruskan ke Gmail. Kerjakan berurutan: **Bagian A dulu, baru Bagian B.**

Dashboard Cloudflare: <https://dash.cloudflare.com>. Nama menu bisa sedikit berbeda dari panduan ini bila Cloudflare memperbarui tampilannya.

---

## Bagian A: Deploy situs

### A1. Pastikan kode terbaru sudah di `main`

Branch `pindah-cloudflare` harus sudah di-merge ke `main` di GitHub. Cloudflare membangun situs dari branch `main`.

- [ ] PR `pindah-cloudflare` sudah di-merge.

### A2. Pastikan DNS domain bersih

Cloudflare → pilih domain `intekmultikon.com` → **DNS → Records**.

- [ ] Tidak ada lagi record **A**, **AAAA**, atau **CNAME** bernama `intekmultikon.com` (atau `@`) maupun `www`. Record lama ke Vercel harus sudah terhapus.
- [ ] Record **MX** dan **TXT** jangan dihapus bila domain sudah punya email aktif.

> Custom domain dipasang otomatis saat deploy dan **ditolak** bila hostname itu masih punya record.

### A3. Hubungkan repository GitHub

1. Cloudflare → **Compute → Workers & Pages** → **Create application**.
2. Pilih **Import a repository** (atau **Continue with GitHub**).
3. Bila diminta, pasang aplikasi Cloudflare di GitHub dan beri akses ke repository `intekmultikon`.
4. Pilih repository `intekmultikon`.

### A4. Isi pengaturan build

Cloudflare mengenali project ini sebagai project `cf` dan mengisi perintah sendiri. Sesuaikan menjadi:

| Pengaturan            | Isi                                     |
| --------------------- | --------------------------------------- |
| Project / Worker name | `intekmultikon-web` (harus persis sama) |
| Production branch     | `main`                                  |
| Build command         | `npm run build`                         |
| Deploy command        | `npx cf deploy --prebuilt`              |
| Root directory        | `/` (kosongkan bila tidak ada pilihan)  |

**Build variables:** untuk deploy pertama, biarkan kosong. Situs akan memakai data contoh dulu, sedangkan Sanity dan Turnstile disambungkan belakangan.

Klik **Save and Deploy** (atau **Deploy**).

### A5. Pantau build

Buka build yang sedang berjalan dan lihat log-nya. Yang diharapkan:

- [ ] `npm run build` selesai dengan tulisan `Complete!`.
- [ ] Langkah deploy menampilkan binding `env.DB`, `env.EMAIL`, `env.KONTAK_LIMITER`, dan `env.ASSETS`.
- [ ] Database D1 `intekmultikon-pesan` dibuat otomatis.
- [ ] Domain `intekmultikon.com` terpasang.

Bila gagal, lihat [Bila ada masalah](#bila-ada-masalah).

### A6. Cek situs

Tunggu 1–5 menit (sertifikat SSL bisa butuh waktu), lalu:

- [ ] <https://intekmultikon.com> terbuka. Coba juga `/tentang`, `/layanan`, `/artikel`, `/kontak`.
- [ ] <https://intekmultikon.com/robots.txt> **tidak** berisi baris "Alamat sementara".
- [ ] Header keamanan terpasang. Dari terminal:

  ```bash
  curl -sI https://intekmultikon.com | grep -i -E "content-security|x-frame|strict-transport"
  ```

> Formulir kontak sudah menyimpan ke D1, tapi **belum mengirim email** sampai Bagian B selesai. Itu normal.

### A7. Arahkan `www` ke domain utama

1. Cloudflare → domain → **Rules → Redirect Rules** → **Templates**.
2. Pilih **Redirect from WWW to root** dan ikuti petunjuknya. Template ini meminta record DNS `www` yang di-proxy (awan oranye); tambahkan bila belum ada.
3. [ ] Cek: <https://www.intekmultikon.com/tentang> berpindah ke `https://intekmultikon.com/tentang`.

### A8. Matikan Vercel

Setelah situs di Cloudflare berjalan normal selama satu atau dua hari:

- [ ] Hapus atau nonaktifkan project di Vercel, supaya tidak ada dua salinan situs.

---

## Bagian B: Email Routing (`@intekmultikon.com` → Gmail)

Email Routing **menerima** email di alamat `@intekmultikon.com` dan **meneruskannya** ke Gmail. Ia tidak menyediakan kotak surat sendiri dan tidak bisa dipakai untuk mengirim email _sebagai_ `info@intekmultikon.com` (untuk itu butuh Google Workspace atau Zoho Mail).

### B1. Daftarkan Gmail sebagai tujuan

1. Cloudflare → **Compute → Email Service → Email Routing** (tampilan lama: domain → **Email → Email Routing**).
2. Tab **Destination addresses** → **Add destination address** → isi alamat Gmail tujuan.
3. Buka Gmail, cari email verifikasi dari Cloudflare, klik tautannya.
4. [ ] Status alamat Gmail menjadi **Verified**.

### B2. Aktifkan Email Routing untuk domain

1. Pilih domain `intekmultikon.com` → **Enable Email Routing** / **Get started**.
2. Cloudflare menawarkan record yang dibutuhkan: 3 record **MX** (`route1/2/3.mx.cloudflare.net`), 1 **TXT SPF**, dan 1 **TXT DKIM**. Klik **Add records and enable**.
3. Bila ada peringatan record MX atau SPF lama yang bentrok, hapus record lama sesuai petunjuk di layar.
4. [ ] Status Email Routing **Enabled** dan semua record bertanda centang.

### B3. Buat alamat email

Tab **Routing rules** → **Custom addresses** → **Create address**:

| Alamat                   | Aksi             | Tujuan       | Untuk                                                |
| ------------------------ | ---------------- | ------------ | ---------------------------------------------------- |
| `info@intekmultikon.com` | Send to an email | Gmail tujuan | Email resmi yang tampil di situs                     |
| `web@intekmultikon.com`  | Send to an email | Gmail tujuan | Pengirim notifikasi formulir; tangkap balasan nyasar |

- [ ] **Catch-all** biarkan **mati**, supaya spam ke alamat acak tidak ikut diteruskan.

### B4. Uji penerusan

- [ ] Kirim email ke `info@intekmultikon.com` dari akun **lain** (bukan Gmail tujuan itu sendiri, karena Gmail kadang membuang email yang tampak dikirim ke dirinya sendiri).
- [ ] Email muncul di Gmail tujuan dalam beberapa detik. Cek juga folder Spam.

### B5. Tambahkan DMARC (disarankan)

Supaya email dari domain ini lebih dipercaya dan tidak masuk spam:

Cloudflare → domain → **DNS → Records → Add record**:

| Type | Name     | Content                                               |
| ---- | -------- | ----------------------------------------------------- |
| TXT  | `_dmarc` | `v=DMARC1; p=none; rua=mailto:info@intekmultikon.com` |

(Atau pakai menu **Email → DMARC Management**, yang bisa membuatkan record ini.)

### B6. Sambungkan formulir kontak ke Gmail

1. Cloudflare → **Workers & Pages** → `intekmultikon-web` → **Settings** → bagian paling atas **Runtime variables and secrets** → **Add variable**.
   - **Jangan** di **Builds → Variables and secrets**: nilai di sana hanya terbaca saat build, sehingga formulir tidak menemukan penerima dan email dilewati diam-diam.
2. Key: `CONTACT_TO_EMAIL`, Value: **alamat Gmail tujuan yang sudah Verified** di B1, lalu **centang kotak Secret**. Variabel biasa yang dibuat dari dashboard bisa terhapus pada deploy berikutnya; secret tetap tersimpan.
   - Bukan `info@intekmultikon.com`: notifikasi hanya bisa dikirim ke alamat yang ada di daftar _Destination addresses_.
   - Lebih dari satu penerima: pisahkan dengan koma, dan semuanya harus terverifikasi.
3. Centang **Production**, lalu **Add 1 variable and deploy**. Cloudflare membuat versi baru Worker dengan secret ini.

### B7. Uji formulir

1. Buka <https://intekmultikon.com/kontak>, isi formulir, kirim.
2. [ ] Muncul pesan "Terima kasih, pesan Anda sudah kami terima…".
3. [ ] Email "Konsultasi baru: …" dari `web@intekmultikon.com` masuk ke Gmail. Bila masuk Spam, tandai **Bukan spam**.
4. [ ] Tombol **Balas** di email itu mengarah ke alamat pengirim formulir.
5. [ ] Pesan tersimpan di D1: **Storage & Databases → D1** → `intekmultikon-pesan` → **Console**:

   ```sql
   SELECT diterima, nama, email, layanan, status FROM pesan_masuk ORDER BY diterima DESC LIMIT 10;
   ```

> Formulir membatasi 3 kiriman per menit per alamat IP. Bila menguji berulang kali dan muncul "Terlalu banyak percobaan", tunggu satu menit.

---

## Bagian C: Turnstile (anti-bot formulir kontak)

Turnstile adalah verifikasi pengganti CAPTCHA dari Cloudflare, gratis. Pengunjung biasa umumnya tidak perlu mengklik apa pun. Kodenya sudah ada di situs dan aktif sendiri bila kedua kunci di bawah diisi.

### C1. Buat widget

1. Di dashboard Cloudflare, buka **Turnstile** (cari "Turnstile" di kotak pencarian dashboard bila tidak terlihat di menu samping), lalu **Add widget**.
2. Isi:
   - **Widget name**: `Formulir kontak intekmultikon`
   - **Hostname**: `intekmultikon.com`. Cukup domain utama, karena `www` sudah diarahkan ke sana.
   - **Widget mode**: **Managed** (disarankan).
   - **Pre-clearance**: **No**.
3. Klik **Create**. Cloudflare menampilkan **Site Key** dan **Secret Key**. Site Key boleh terlihat publik, sedangkan Secret Key rahasia dan jangan dikirim lewat chat atau email.

### C2. Isi kunci di Worker

Buka **Workers & Pages → intekmultikon-web → Settings**. Kedua kunci ditaruh di bagian yang **berbeda**:

| Nama                        | Bagian                              | Jenis      | Isi        |
| --------------------------- | ----------------------------------- | ---------- | ---------- |
| `TURNSTILE_SECRET_KEY`      | **Variables and secrets** (runtime) | **Secret** | Secret Key |
| `PUBLIC_TURNSTILE_SITE_KEY` | **Build → Variables and secrets**   | Text       | Site Key   |

Site Key dibaca saat build, sehingga perubahan baru tampil setelah build berikutnya. Jalankan build ulang dengan **Deployments → build terakhir → Retry build**, atau Publish apa saja di `/admin`.

### C3. Uji

1. Buka `https://intekmultikon.com/kontak`. Di atas tombol **Kirim** harus muncul kotak verifikasi Cloudflare.
2. Kirim pesan uji seperti di B7. Pesan harus tetap masuk ke D1 dan Gmail.
3. Bila gagal, cek **Logs**. Pesan `[kontak] Turnstile menolak token: …` menyebut kode errornya.

> Selama kunci belum diisi, formulir tetap bekerja tanpa Turnstile, hanya dilindungi pembatas 3 kiriman per menit per IP.

---

## Bila ada masalah

| Gejala                                                                      | Penyebab dan solusi                                                                                                                                                                                                                                         |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deploy gagal: domain/hostname sudah punya record DNS                        | Hapus record A/AAAA/CNAME untuk `intekmultikon.com` (langkah A2), lalu **Retry deployment**.                                                                                                                                                                |
| Build gagal karena versi Node                                               | Tambahkan build variable `NODE_VERSION` = `24`, lalu ulangi build.                                                                                                                                                                                          |
| Worker yang dibuat bernama lain                                             | Nama Worker harus `intekmultikon-web` (sama dengan `cloudflare.config.ts`). Ubah di pengaturan build, atau beri tahu developer.                                                                                                                             |
| Deploy gagal: _local configuration … differs from the remote configuration_ | Pengaturan Worker diubah di dashboard sehingga berbeda dari `cloudflare.config.ts`. Samakan isi `cloudflare.config.ts` dengan perbedaan yang ditampilkan log (beri tahu developer), lalu ulangi build. Jangan pakai `--force` tanpa memeriksa perbedaannya. |
| Situs tampil tapi `/kontak` gagal mengirim                                  | Cek **Workers & Pages → intekmultikon-web → Logs**. Pesan diawali `[kontak]` menjelaskan penyebabnya.                                                                                                                                                       |
| Email notifikasi tidak datang, tapi pesan ada di D1                         | `CONTACT_TO_EMAIL` belum diisi di **Runtime** variables (bukan Builds), belum terverifikasi (B1), atau masuk Spam. Pesan tetap aman di D1.                                                                                                                  |
| Email ke `info@` tidak diteruskan                                           | Pastikan record MX di B2 bertanda centang, tujuan berstatus Verified, dan uji dari akun lain (B4).                                                                                                                                                          |
| Kotak Turnstile tidak muncul di `/kontak`                                   | `PUBLIC_TURNSTILE_SITE_KEY` harus di **Build** variables (bukan runtime), lalu build ulang (C2).                                                                                                                                                            |
| Kotak Turnstile menampilkan error domain                                    | Hostname `intekmultikon.com` belum ditambahkan di widget (C1).                                                                                                                                                                                              |
| Setiap kiriman ditolak "Verifikasi keamanan gagal"                          | `TURNSTILE_SECRET_KEY` salah atau berasal dari widget lain. Log menampilkan `invalid-input-secret`. Salin ulang Secret Key dari widget yang sama dengan Site Key.                                                                                           |

---

## Setelah ini

Langkah lanjutan ada di `README.md` dan `docs/RENCANA-PERBAIKAN.md`:

- Isi email resmi di `src/config/site.ts` (`contact.email`) supaya tampil di situs.
- Aktifkan Sanity (impor data, CORS, build variable `PUBLIC_SANITY_PROJECT_ID`).
- Pasang Turnstile (Bagian C).
- Buat deploy hook untuk webhook Sanity dan rebuild harian.
