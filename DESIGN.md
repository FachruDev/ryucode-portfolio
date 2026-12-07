# ryucode: arah desain "Bunglon"

Situs ini tidak punya warna merek. Setiap catatan (proyek, buku, kutipan, pendapat) membawa satu warna, dan seluruh halaman ikut berubah ke warna itu saat benda tersebut disentuh, digulir ke tengah layar, atau dibuka.

Design read: portfolio pribadi dan jurnal untuk pembaca yang datang untuk melihat karya dan membaca catatan, dengan bahasa visual "benda di meja dan rak", dial ENERGY 3 / RHYTHM 3 / MOTION 2.

## Keputusan dan alasannya

| Keputusan | Alasan |
|---|---|
| Warna latar = warna isi dicampur 22% (gelap) atau 16% (terang) ke warna dasar | Isi yang memberi warna, bukan merek. Campuran dibatasi supaya teks tinta dan teks redup tetap lolos WCAG AA di semua warna (terendah 4.94:1). |
| Teks tidak pernah memakai warna isi | Warna isi hanya untuk bidang dan bentuk. Teks di atas sampul memilih tinta gelap atau terang yang kontrasnya lebih tinggi (`inkOn`). |
| Banyak warna di satu halaman | Bukan palet bebas: setiap warna milik satu catatan dan selalu muncul bersama labelnya. Antarmuka sendiri hanya dua tinta netral. |
| Rak untuk yang selesai, papan untuk yang sekilas | Proyek, bacaan, dan pendapat panjang berdiri di rak sebagai benda. Coretan pendek ditempel di papan di bawah rak sebagai kartu, supaya catatan harian tidak menenggelamkan karya di rak. |
| Beranda sebagai meja, jurnal sebagai rak | Isi utama situs adalah benda yang selesai dikerjakan dan dibaca. Meja dan rak menyusunnya sebagai benda, bukan sebagai daftar. Ini motif identitasnya. |
| Kolase meja dengan ukuran berbeda | Ukuran mengikuti posisi pilihan penulis (`meta.desk`), bukan template grid. Slot 1 untuk karya yang paling ingin ditunjukkan. |
| Sampul geometris dari satu warna | Polanya dipilih penulis, warnanya dari catatan. Tanpa foto, pola berdiri sendiri. |
| Foto selalu di dalam bingkai pola | Foto tidak pernah menggantikan sampul. Matahari, garis, dan titik digambar di atas foto; lengkung, terbit, blok, dan cincin memegang foto di dalam bentuknya. Saat diam foto diwarnai dua nada dengan warna catatan, jadi meja tetap satu palet. Hanya halaman catatan yang menampilkan foto utuh (`photo="fill"`). |
| Bricolage Grotesque | Nakal di ukuran besar, tenang di ukuran kecil, jadi satu keluarga bisa membawa judul dan isi. |
| Instrument Serif | Hanya untuk kutipan, selalu besar dan miring, supaya kutipan terasa berbeda dari tulisan sendiri. |
| Fragment Mono | Label kecil: jenis, tanggal, keterangan. Tidak dipakai untuk judul. |
| Sudut 8 px (sampul), pil (tombol, label), 4 px (punggung buku) | Bentuk menandai jenis benda: sampul, kontrol, dan barang di rak. |
| Gerak: latar 600 ms, angkat 400 ms, sampul jadi halaman 550 ms | Gerak hanya muncul karena aksi pengunjung. Satu kurva untuk semuanya: `cubic-bezier(.3, .7, .2, 1)`. |
| Kartu bagikan dari benda yang sama | Gambar bagikan catatan memakai warna, judul, dan sampulnya dalam pose "bangun"; kartu situs memakai rak dengan tanda jenis yang sama. Link yang dibagikan sudah membawa identitas sebelum diklik. |
| Tidak dipakai: parallax, loop tanpa akhir, kursor kustom | Tidak ada yang bergerak tanpa diminta. Semua gerak berhenti saat perangkat meminta gerak dikurangi. |

## Benda yang bereaksi

Sebagian besar situs bekerja seperti rak: benda bereaksi saat disentuh, seperti benda sungguhan.

| Benda | Reaksi | Alasan |
|---|---|---|
| Sampul (SVG, 7 pola) | Bangun saat hover, fokus, atau aktif: matahari naik, pintu terbuka, cincin berputar, dan seterusnya. Setiap pola adalah tumpukan lapisan: tekstur (boleh terpotong), pita (merentang ke lebar sampul), dan figur (selalu utuh), sehingga sampul lebar maupun tegak tidak memotong motif. Dengan foto, foto kembali berwarna saat sampul bangun, dan garis serta titik menyingkir supaya foto terlihat. | Membuat setiap catatan terasa hidup tanpa animasi yang berjalan sendiri. |
| Punggung buku di rak | Ditarik 28 px; tutup kotak terangkat, pita buku merenggang, tali buku catatan bergeser ke samping; tetangga condong 1°, tidak sampai menimpa buku sebelah | Bentuk dan gerak menandai jenis catatan sebelum labelnya terbaca. |
| Potret dan sampul catatan | Lapisan bergeser beberapa piksel mengikuti kursor (`PointerTilt`) | Satu titik fokus per halaman yang terasa bisa disentuh. |
| Kartu coretan di papan | Ditempel miring sedikit (tetap per coretan); saat disentuh tegak, terangkat, pinnya membesar, dan warna halaman ikut kartu | Papan terasa ditempel tangan, dan pin yang sama dengan kartu kutipan di rak mengikat keduanya. |
| Wordmark di footer | Huruf yang ditunjuk terangkat, tetangganya condong | Mengulang motif rak di bagian paling bawah setiap halaman. |
| CMS | Pilihan pola dan pratinjau sampul ikut bergerak saat disentuh. Editor isi memakai tipografi halaman catatan dan hanya menawarkan format yang bisa ditampilkan halaman itu. | Penulis melihat benda yang sama dengan yang dilihat pembaca. |

Semua reaksi butuh aksi (hover, fokus, gulir, klik) dan berhenti saat perangkat meminta gerak dikurangi.

Sistem desain lengkap (token, buku merek, komponen) juga ada sebagai Artifact Design System "Bunglon" di claude.ai.

## Di layar sentuh

Tidak ada hover, jadi benda yang paling dekat ke tengah layar menentukan warna, dan keterangannya menempel di bawah layar sebagai pil. Rak bisa digeser ke samping; ketuk untuk menarik benda keluar.
