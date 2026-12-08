# Buat website: halaman pemasangan bertahap

Status: disetujui pemilik dan sudah dibangun (324 tes hijau). Melanjutkan [website-aplikasi](2026-12-03-website-aplikasi-design.md). Menggantikan dialog "Buat website" yang sekarang.

## Tujuan
Setelah pelanggan memilih jenis dari tombol Buat website (Template CMS, Aplikasi Docker, Deploy source code), konfigurasinya berlangsung di halaman tersendiri, bukan di dialog di atas panel. Tiap jenis punya urutan langkah sendiri.

## Bukan tujuan
Pemasangan sungguhan, katalog dari server, pembayaran, domain baru (beli domain tetap lewat menu Domain). Semua data contoh di memori.

## Yang sudah ada
Tombol Buat website membuka pilihan tiga jenis, lalu dialog berisi isian ringkas. `createApp` di API contoh sudah menambah website berstatus "Sedang deploy".

## Yang ditambah

| Bagian | Isi |
|---|---|
| Rute | `/buat-website/:jenis` dengan `?hosting=h1`. Jenis: `cms`, `docker`, `source-code`. Tanpa `hosting`, langkah pertama meminta memilih hosting aktif. Rute ini tanpa sidebar. |
| Kerangka halaman | Bilah atas ramping: logo, nama layanan hosting, tombol "Kembali ke Website dan Aplikasi" (konfirmasi bila isian sudah diubah). Di bawahnya dua kolom: **daftar langkah vertikal** di kiri (kartu gelap sewarna sidebar, langkah selesai bercentang, langkah aktif oranye, bisa diklik mundur), dan **kartu putih isi langkah** di kanan dengan bilah bawah menempel: Kembali dan Lanjut. Ringkasan pilihan sementara tampil di kiri bawah daftar langkah. |
| Template CMS (4 langkah) | 1 Aplikasi: kolom cari dan chip kategori (Semua, CMS, Toko online, Belajar, Komunitas); pilihan berupa baris lebar dengan ikon, nama, deskripsi satu baris, dan label teknologi, dipilih lewat klik lalu Lanjut (bukan tombol per kartu). Isi: WordPress, Moodle, PrestaShop, Joomla, OpenCart, Drupal, Nextcloud, Flarum. 2 Konfigurasi: judul, pengguna admin, email admin, kata sandi (pengukur kekuatan), bahasa. 3 Domain. 4 Tinjau. |
| Aplikasi Docker (4 langkah) | 1 Image: kolom image dan tag, plus contoh cepat (Nginx, Node, n8n, Redis, Uptime Kuma). 2 Jalankan: port, variabel lingkungan (tambah, hapus baris), batas memori. 3 Domain. 4 Tinjau. |
| Deploy source code (4 langkah) | 1 Sumber: tiga pilihan (unggah ZIP, ambil dari repository Git, folder kosong lalu unggah lewat FTP). 2 Runtime: PHP (versi), Node.js, atau situs statis; folder akar dan perintah mulai (Node). 3 Domain. 4 Tinjau. |
| Langkah Domain (bersama) | Pilih satu: subdomain sementara `nama.panel-01.xcube.id` (otomatis dari nama), atau domain milik pelanggan yang aktif (dari daftar domain), atau lewati dan atur nanti. |
| Langkah Tinjau (bersama) | Ringkasan semua pilihan, tiap bagian punya tautan "Ubah" ke langkahnya. Tombol utama "Pasang sekarang". Setelahnya: toast "Website X sedang di-deploy", kembali ke Website dan Aplikasi, website baru tampil Sedang deploy. |
| Dialog lama | Dihapus. Tombol Buat website di halaman jenis (Template CMS, Aplikasi, Source Code) langsung membuka wizard jenis itu. |

Gaya: bukan salinan referensi. Memakai token panel (canvas abu hangat, kartu putih `rounded-xl`, tombol utama oranye hanya satu per layar), langkah vertikal, pilihan berbentuk baris yang bisa dipilih (radio berkartu), bukan grid kartu dengan tombol oranye besar tiap kartu.

## Pendekatan yang dipertimbangkan
1. **Satu kerangka wizard dengan langkah per jenis (dipilih):** satu komponen kerangka, tiap jenis memberi daftar langkahnya; langkah Domain dan Tinjau dipakai bersama.
2. Tiga halaman terpisah tanpa kerangka bersama: bebas disesuaikan, tetapi tiga kali kode dan gaya mudah melenceng.
3. Tetap dialog tetapi lebih besar: paling murah, tetapi bukan yang diminta pemilik.

## Keputusan saya (bisa diubah)
- Katalog contoh: 8 aplikasi (di atas), deskripsi karangan saya dalam bahasa Indonesia.
- Subdomain sementara memakai pola yang sudah ada (`*.panel-01.xcube.id`).
- Kata sandi admin tidak disimpan di data contoh; hanya ditampilkan sebagai ringkasan bertopeng.
- Jenis dan langkah tidak tersimpan bila halaman ditutup (tanpa draf).
- AI Builder tidak ada di wizard ini.

## Diserahkan ke pembangun
Teks bantu, ikon tiap aplikasi (ikon generik, tanpa logo merek), urutan kolom, nama berkas.

## Pengujian
Tes baru: rute dan hosting terpilih dari query, daftar langkah tiap jenis, katalog (cari, kategori, pilih), validasi tiap langkah (judul, email, kata sandi, image, port, variabel, sumber), langkah Domain (tiga pilihan), Tinjau memuat semua pilihan dan tautan Ubah, Pasang sekarang menambah website (nama aplikasi Moodle tampil di daftar), konfirmasi saat kembali, tombol Buat website di halaman jenis menuju wizard. Audit tombol (satu primary per halaman) dan tes rute memuat rute baru; tes dialog lama diganti.

## Revisi setelah ditinjau pemilik (2026-12-03)
- Daftar langkah vertikal, "Langkah x dari y", dan bilah progres dihapus. Halaman penuh satu kolom; tiap tahap hanya menampilkan judul tahap.
- Langkah Aplikasi: grid kartu (2/3/4 kolom) dengan logo (paket simple-icons, CC0; OpenCart dan Flarum memakai lambang pengganti karena tidak tersedia), kategori, deskripsi, dan tombol "Pasang" per kartu yang memilih sekaligus lanjut ke Konfigurasi. Tombol Lanjut disembunyikan di tahap ini.
- Pilihan radio berkartu (sumber, runtime, domain) memakai tombol "Pilih"/"Dipilih" menggantikan bullet.
- Tahap lain berada di kartu putih dengan bilah bawah Kembali dan Lanjut/Pasang sekarang.
