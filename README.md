# ryucode

Portfolio dan jurnal pribadi dengan CMS sendiri. Arah desain: [DESIGN.md](DESIGN.md). Token dan halaman referensi: `lib/design/tokens.ts` dan `/sistem-desain`. Audit keamanan: [docs/security](docs/security).

## Menjalankan secara lokal

```bash
bun install
cp .env.example .env.local   # isi nilainya; .env.local menimpa .env
bun run dev                  # http://localhost:3000
```

Gunakan branch Neon terpisah (misalnya `dev`) untuk `DATABASE_URL` dan `AWS_ENDPOINT_URL_S3` di `.env.local`, supaya data uji tidak masuk ke produksi.

## Database

```bash
bun run db:generate                                        # setelah mengubah lib/db/schema.ts
MIGRATION_DATABASE_URL="postgresql://..." bun run db:migrate   # selalu sebut target secara eksplisit
bun run db:seed                                            # impor catatan contoh dari scripts/seed/jurnal
bun run db:seed-images                                     # foto contoh CC0 untuk sampul dan potret
bun run admin:create                                       # buat akun CMS (satu pemilik, pendaftaran publik mati)
bun run admin:password                                     # atur kata sandi baru kalau lupa, semua sesi dikeluarkan
```

Skrip membaca `.env.local` (branch dev). Untuk database di `.env` (produksi), jalankan dengan `bun --env-file=.env scripts/create-admin.ts` atau `bun --env-file=.env scripts/reset-password.ts`. Kata sandi yang masih diingat cukup diganti di CMS, menu **Akun**.

Skrip `db:seed`, `db:seed-images`, `admin:create`, dan `admin:password` menampilkan host database tujuan dan meminta konfirmasi sebelum menulis. Foto contoh berlisensi CC0 1.0 dari StockSnap; sumber dan fotografernya tercatat di `scripts/seed/images.json`. Ganti dengan foto sendiri lewat CMS.

## Menulis

Buka `/admin`, masuk, lalu:

- **Catatan**: judul, jenis (dikerjakan, dibaca, kutipan, pendapat), status draf atau terbit, tanggal, warna, pola sampul atau foto sampul, posisi di meja beranda (slot 1 sampai 8), ringkasan, dan isi. Catatan proyek (dikerjakan) juga punya data proyek: nama, tahun, peran, teknologi, serta tautan demo dan tautan kode yang tampil di bawah tulisan. Isi ditulis di editor bertombol (judul bagian, tebal, miring, tautan, kutipan, daftar, pemisah, gambar) yang tampil persis seperti halaman catatan; di database tetap disimpan sebagai Markdown.
- **Coretan**: tulisan pendek tanpa judul dan sampul (keluhan, temuan kecil, kutipan dengan sumber). Tampil sebagai kartu di papan halaman Jurnal, terbaru di kiri atas; tiga yang terbaru juga muncul di beranda. Ctrl+Enter langsung menempel.
- **Pengaturan**: nama, peran, kota, fokus, perkenalan, email publik, tautan footer, warna dan foto potret, dan daftar "yang membentuk saya".
- **Akun**: ganti kata sandi (minimal 12 karakter). Perangkat lain yang masih masuk langsung dikeluarkan.

Perubahan tampil di situs segera setelah disimpan, tanpa deploy ulang.

Foto yang diunggah (sampul, potret, gambar di isi) diperkecil di browser sebelum dikirim: sisi terpanjang maksimal 2000 px, disimpan sebagai WebP, dan data EXIF (termasuk lokasi GPS dari HP) dibuang. Foto HP sampai 40 MB bisa langsung dipilih. GIF dikirim apa adanya (maksimal 5 MB) supaya animasinya tetap.

Draf bisa dilihat dulu persis seperti di situs lewat tombol **Pratinjau** di editor (`/pratinjau/<id>`). Halaman ini hanya terbuka untuk admin yang sudah masuk, tidak diindeks, dan selalu menampilkan versi tersimpan terakhir.

Tulisan tidak hilang begitu saja: CMS bertanya dulu sebelum menutup tab atau pindah halaman kalau ada perubahan yang belum disimpan, dan judul, ringkasan, serta isi catatan (juga coretan baru) disimpan otomatis di browser saat mengetik. Saat halaman dibuka lagi, CMS menawarkan **Pulihkan** atau **Buang**. Simpanan di browser dihapus setelah berhasil disimpan dan saat keluar dari CMS.

## Dibagikan dan ditemukan

- **Gambar bagikan** (1200 × 630) dibuat otomatis: tiap catatan memakai warna, judul, dan sampulnya (foto atau pola dalam pose "bangun"); halaman lain memakai kartu situs dengan rak dari warna catatan. Font ada di `assets/fonts` (OFL).
- **RSS** di `/rss.xml` (catatan bertanggal, terbaru dulu), ditautkan dari setiap halaman.
- **Sitemap** di `/sitemap.xml` dan **robots.txt** (CMS dan API tidak diindeks).
- Alamat lengkap memakai `SITE_URL`, lalu `BETTER_AUTH_URL`, lalu alamat produksi dari Vercel.

## Struktur

```
app/(site)/        halaman publik: beranda (meja), jurnal (rak), catatan, tentang, sistem-desain
app/admin/         CMS: masuk, catatan, pengaturan
components/        covers/ (sampul SVG), journal/ (meja, rak, markdown), site/, admin/
lib/db/            skema Drizzle dan klien Neon
lib/auth/          Better Auth: server, klien, requireAdmin()
lib/journal/       tipe, query ber-cache, validasi zod
lib/cms/           server action CMS
lib/storage/       Neon Object Storage (S3)
lib/design/        token sistem desain
scripts/           seed dan pembuatan admin
```
