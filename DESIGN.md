# ryucode: arah desain "Bunglon"

Situs ini tidak punya warna merek. Setiap catatan (proyek, buku, kutipan, pendapat) membawa satu warna, dan seluruh halaman ikut berubah ke warna itu saat benda tersebut disentuh, digulir ke tengah layar, atau dibuka.

Design read: portfolio pribadi dan jurnal untuk pembaca yang datang untuk melihat karya dan membaca catatan, dengan bahasa visual "benda di meja dan rak", dial ENERGY 3 / RHYTHM 3 / MOTION 2.

## Keputusan dan alasannya

| Keputusan | Alasan |
|---|---|
| Warna latar = warna isi dicampur 22% (gelap) atau 16% (terang) ke warna dasar | Isi yang memberi warna, bukan merek. Campuran dibatasi supaya teks tinta dan teks redup tetap lolos WCAG AA di semua warna (terendah 4.94:1). |
| Teks tidak pernah memakai warna isi | Warna isi hanya untuk bidang dan bentuk. Teks di atas sampul memilih tinta gelap atau terang yang kontrasnya lebih tinggi (`inkOn`). |
| Banyak warna di satu halaman | Bukan palet bebas: setiap warna milik satu catatan dan selalu muncul bersama labelnya. Antarmuka sendiri hanya dua tinta netral. |
| Beranda sebagai meja, jurnal sebagai rak | Isi utama situs adalah benda yang selesai dikerjakan dan dibaca. Meja dan rak menyusunnya sebagai benda, bukan sebagai daftar. Ini motif identitasnya. |
| Kolase meja dengan ukuran berbeda | Ukuran mengikuti posisi pilihan penulis (`meta.desk`), bukan template grid. Slot 1 untuk karya yang paling ingin ditunjukkan. |
| Sampul geometris dari satu warna | Placeholder jujur untuk catatan tanpa foto. Polanya dipilih penulis, warnanya dari catatan. |
| Bricolage Grotesque | Nakal di ukuran besar, tenang di ukuran kecil, jadi satu keluarga bisa membawa judul dan isi. |
| Instrument Serif | Hanya untuk kutipan, selalu besar dan miring, supaya kutipan terasa berbeda dari tulisan sendiri. |
| Fragment Mono | Label kecil: jenis, tanggal, keterangan. Tidak dipakai untuk judul. |
| Sudut 8 px (sampul), pil (tombol, label), 4 px (punggung buku) | Bentuk menandai jenis benda: sampul, kontrol, dan barang di rak. |
| Gerak: latar 600 ms, angkat 400 ms, sampul jadi halaman 550 ms | Gerak hanya muncul karena aksi pengunjung. Satu kurva untuk semuanya: `cubic-bezier(.3, .7, .2, 1)`. |
| Tidak dipakai: parallax, loop tanpa akhir, kursor kustom | Tidak ada yang bergerak tanpa diminta. Semua gerak berhenti saat perangkat meminta gerak dikurangi. |

## Di layar sentuh

Tidak ada hover, jadi benda yang paling dekat ke tengah layar menentukan warna, dan keterangannya menempel di bawah layar sebagai pil. Rak bisa digeser ke samping; ketuk untuk menarik benda keluar.
