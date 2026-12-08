# Website dan Aplikasi: perombakan menu Hosting (tahap 3, putaran dua)

Status: disetujui pemilik dan sudah dibangun (302 tes hijau). Mengubah bagian Website dari [menu-restructure](2026-12-03-menu-restructure-design.md). Domain menyusul setelah pemilik memberi daftarnya.

## Tujuan
Halaman utama menu "Website dan Aplikasi" memudahkan pelanggan yang punya banyak website: cari, ganti tampilan, buat website baru dengan cepat, dan telusuri dengan halaman.

## Bukan tujuan
Tangkapan layar website sungguhan (thumbnail masih ilustrasi), pengurutan kolom, aksi massal.

## Yang ditambah atau diubah

| Bagian | Isi |
|---|---|
| Nama menu | "Website" menjadi "Website dan Aplikasi" (sidebar, flyout, bottom nav, pencarian, crumbs). |
| Judul dan deskripsi | Judul "Website" di halaman dan deskripsinya dihapus; crumbs di topbar sudah menunjukkan lokasi. |
| Baris hosting | Menampilkan nama layanan, nama paket, dan jumlah website, tanpa nama domain (hosting boleh dibeli tanpa domain). Contoh: **Hosting Toko Batik**, Hosting Bisnis, 5 website. Status dan "Kelola" tetap. |
| Toolbar | Satu baris di atas daftar: kolom cari nama website, pilihan tampilan (Daftar / Kolom), dan tombol **Buat website** (satu-satunya primary). Tombol "Beli hosting baru" jadi secondary di baris yang sama. Tombol Buat website di dalam tiap hosting dihapus. |
| Cari | Menyaring nama website di semua hosting. Hosting tanpa hasil disembunyikan, yang ada hasilnya terbuka otomatis. |
| Tampilan | **Daftar**: tabel seperti sekarang. **Kolom**: kartu berisi thumbnail, nama, domain, jenis, status, tombol Kelola, tersusun dalam grid (1 kolom di HP, 2 di tablet, 3 di desktop). Pilihan diingat di peramban. |
| Thumbnail | Di sisi kiri tiap baris dan di atas kartu: ilustrasi dari inisial nama dengan warna tetap per website, dan ikon jenis (WordPress, Docker, Node.js, kode). |
| Pagination | Di bawah daftar tiap hosting: pilihan jumlah per halaman (5, 10, 20, 50; awal 10), tombol sebelumnya dan berikutnya, teks "1 sampai 10 dari 23". Kembali ke halaman 1 saat cari atau ganti jumlah. |
| Dropdown | Template CMS, Aplikasi, Source Code, Migrasi. Tiga pertama membuka daftar website sejenis di semua hosting (seperti filter), dengan toolbar, tampilan, dan pagination yang sama plus kolom hosting. |
| Pemetaan jenis | Template CMS = WordPress. Aplikasi = Docker dan Node.js. Source Code = kode sendiri (PHP/HTML). AI Builder keluar dari dropdown; tetap bisa dipilih di dialog Buat website. |
| Rute | `/website/cms`, `/website/aplikasi`, `/website/source-code`. Rute lama (`wordpress`, `php`, `web-apps`) dialihkan ke yang baru. |

## Pendekatan yang dipertimbangkan
1. **Toolbar bersama untuk semua daftar website (dipilih):** satu komponen (cari, tampilan, buat, pagination) dipakai di halaman utama dan tiga halaman jenis; konsisten dan murah diuji.
2. Toolbar terpisah per hosting: tombol Buat website selalu dekat hostingnya, tetapi berulang dan tidak terlihat bila akordion tertutup.
3. Daftar website datar tanpa akordion hosting: paling sederhana, tetapi menyalahi permintaan pemilik bahwa hosting dibuka sebagai akordion.

## Keputusan saya (bisa diubah)
- "Nama layanan" memakai kolom baru `serviceName` di data hosting (contoh: "Hosting Toko Batik"); bila kosong tampil "Web Hosting". Nanti pelanggan bisa mengganti namanya di Pengaturan hosting.
- Pagination berlaku per hosting, bukan satu pagination untuk seluruh halaman.
- Data contoh ditambah beberapa website agar pagination terlihat.
- Palet canvas dan sidebar sudah diubah (canvas `#F8F6F3`, sidebar `#2D2825`), token design system disinkronkan.

## Diserahkan ke pembangun
Warna thumbnail, teks kosong, nama berkas, nama komponen.

## Pengujian
Tes baru: nama menu, baris hosting tanpa domain (nama layanan, paket, jumlah), cari menyaring dan membuka hosting, ganti tampilan Daftar/Kolom, pagination (jumlah per halaman, navigasi, reset saat cari), satu primary di halaman, filter jenis di tiga rute dan pengalihan rute lama. Audit tombol dan tes rute disesuaikan.

## Revisi setelah ditinjau pemilik (2026-12-03)
- Daftar website berupa kartu baris (bukan tabel) dengan thumbnail persegi panjang; mode Kolom 4 kolom; ikon untuk Daftar dan Kolom; animasi hover dan skeleton.
- Pagination mengikuti referensi: ukuran halaman, "1 ke 10 dari 13", pertama, sebelumnya, "Halaman 1 dari 2", berikutnya, terakhir.
- Judul besar "Website dan Aplikasi" di halaman dengan Beli hosting baru (secondary, ikon keranjang) di pojok kanan; jejak halaman topbar disembunyikan di halaman tingkat satu.
- Info hosting: nama layanan, paket, jumlah website, jatuh tempo; tanpa harga, resource, dan lencana Aktif. Angka jumlah di sidebar dihapus.
- Buat website (primary, hanya di hosting aktif pertama) ada di kartu hosting di samping Kelola dan membuka pilihan: Template CMS (WordPress, Moodle, PrestaShop, Joomla, OpenCart, Drupal), Aplikasi Docker, Deploy source code. AI Builder tidak lagi ada di alur ini.
- Hover kartu hosting: oranye transparan dengan border oranye. Panel menu hosting memakai warna satu tingkat lebih terang dari sidebar utama.

## Beranda: kondisi belum punya layanan (2026-12-04)
- Kartu Lengkapi akunmu dihapus dari kondisi ini; di kondisi sudah punya layanan tetap ada, tetapi berupa kartu putih tenang (cincin progres, chip langkah).
- Urutan baru: sapaan, banner promo (gradasi gelap, tiket diskon, kode, sisa hari; satu-satunya tombol primary), "Mulai dari sini" (Domain, Hosting, Cloud VPS dengan panel ilustrasi berwarna jenuh; lalu Email bisnis, AI Builder, Add-on), "Online dalam 3 langkah", "Kenapa Jagoan Hosting" (200.000+ pelanggan sejak 2007, respon CS ≤ 3 menit, uptime 99,9%, garansi 30 hari), ajakan hubungi support.
- Bahasa dan produk disadur dari jagoanhosting.com (domain mulai Rp 15.000/thn, garansi 30 hari uang kembali, support WhatsApp 24 jam). Data promo di `src/lib/promo.ts` adalah contoh.
- Cloud VPS tidak lagi "segera"; menuju /vps/produk.
- Putaran dua (2026-12-04): banner promo menjadi karusel tiga promo (hosting, domain, VPS) dengan hitung mundur per detik, berganti tiap 7 detik, berhenti saat kursor atau fokus di atasnya dan bila pengguna meminta gerak dikurangi; pencari paket dua pertanyaan (tujuan, ramai pengunjung) dengan rekomendasi dari katalog yang sama dengan halaman pesan; pita tipis pengingat langkah akun berikutnya (bisa ditutup).
- Putaran tiga (2026-12-04): Beranda belum punya layanan disederhanakan: sapaan, tiga kartu paket utama, banner promo ringkas, kartu AI Builder, pencari paket. Pita pengingat akun, kartu Email/Add-on, 3 langkah, alasan memilih, dan ajakan support dihapus.
- Putaran empat (2026-12-04): banner promo memakai tema warna sendiri per promo (hosting oranye muda, domain biru muda, VPS hijau muda; gradasi lembut, bukan gelap seperti sidebar). Pencari paket diganti katalog bertab (Hosting, Cloud VPS, Email bisnis, Lainnya) berisi kartu paket dengan harga, kecocokan, dan daftar isi; "Paling populer" ditandai. Sapaan Beranda berganti tiap hari (7 variasi, memakai nama depan, bahasa hangat tanpa ajakan membeli) untuk kondisi baru maupun aktif (`src/lib/sapaan.ts`). Footer copyright ditambahkan di semua halaman panel.
- Putaran lima (2026-12-07): katalog bertab dikembalikan ke pencari paket dua pertanyaan (kebutuhan, ramai pengunjung) yang memberi satu rekomendasi (`src/lib/rekomendasi.ts`).
