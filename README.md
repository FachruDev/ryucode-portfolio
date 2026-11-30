# ryucode

Portfolio dan jurnal pribadi. Arah desainnya ada di [DESIGN.md](DESIGN.md).

## Menjalankan

```bash
bun install
bun run dev      # http://localhost:3000
bun run build    # build produksi
bun run start    # menjalankan hasil build
```

## Mengisi data diri

Buka `lib/site.ts`. Ganti teks dalam [kurung siku]. Email dan tautan yang dibiarkan kosong tidak ditampilkan, jadi tidak ada tautan mati.

## Menulis catatan jurnal

Satu catatan = satu file di `content/jurnal/`. Nama file menjadi alamatnya: `buku-baru.mdx` tampil di `/jurnal/buku-baru`.

```mdx
export const meta = {
  title: "Setelah membaca Judul Buku",
  kind: "dibaca",          // dikerjakan | dibaca | kutipan | pendapat
  date: "2026-12-01",      // atau null selama masih draf
  color: "#2E86AB",        // warna catatan; seluruh halaman ikut warna ini
  cover: "lengkung",       // matahari | lengkung | garis | terbit | titik | blok | cincin
  excerpt: "Satu kalimat ringkasan.",
  desk: 2,                 // opsional: posisi di meja beranda, 1 sampai 8
  source: "Nama Penulis",  // opsional, untuk bacaan dan kutipan
  // project: { name, year, role, stack }  // opsional, untuk catatan "dikerjakan"
};

Isi catatan ditulis dengan Markdown biasa.

## Konteks

Paragraf...

> Kalimat yang ingin diingat tampil sebagai kutipan besar.
```

Kalau ada isian `meta` yang salah, build berhenti dan menyebut file serta isian yang perlu diperbaiki.

File `content/jurnal/contoh-*.mdx` adalah contoh berlabel. Ganti isinya atau hapus.
