# Hosting: kedalaman fitur (tahap 3, menu pertama)

Status: disetujui pemilik dan sudah dibangun (209 tes hijau). Melanjutkan [panel-redesign](2026-12-03-panel-redesign-design.md).

## Tujuan
Pelanggan yang sudah punya hosting bisa mengurus hosting-nya dari panel tanpa membuka cPanel dulu: lihat semua website, buat website baru, atur database/FTP/email/file, backup, dan ajukan migrasi atau perpanjangan. Semua masih data contoh di memori.

## Bukan tujuan
Backend sungguhan, terminal/SSH, DNS (masuk Domain), order paket baru (`/pesan` ditahan).

## Keputusan pemilik
- Urutan menu tahap 3: Hosting, Domain, Email, VPS, Addon, Integrasi.
- "Buat website" dimulai dari hosting yang sudah dipunya (usulan saya, disetujui dengan "dari hosting dulu").

## Yang sudah ada
Daftar hosting, Ringkasan, Website & aplikasi, Database, FTP, Email, File manager, Keamanan, Pengaturan, Migrasi (form), Perpanjang (dialog durasi).

## Yang ditambah

| Bagian | Isi |
|---|---|
| Hosting saya | Daftar hosting tetap. Di bawahnya tab "Website saya": semua website lintas hosting (nama, hosting, jenis, status, buka/kelola). |
| Buat website | Dialog 4 langkah-ringan dari satu hosting: pilih jenis (WordPress, Docker, AI Builder, PHP/HTML) lalu isian khusus jenis itu (WordPress: judul, akun admin; Docker: image dan port; AI Builder: tautan ke `/ai-builder`; PHP/HTML: nama folder). Hasilnya muncul di daftar aplikasi dengan status "Sedang deploy" lalu "Aktif". |
| Detail hosting | Halaman Backup baru (daftar cadangan, "Buat backup sekarang", "Pulihkan" dengan konfirmasi). Pengaturan: versi PHP, zona waktu, dan batas memori. Database: tombol "Buka phpMyAdmin" (contoh). |
| Migrasi | Setelah dikirim, permintaan tampil sebagai daftar berstatus (Diterima, Diproses, Selesai) di halaman yang sama. |
| Perpanjang | Setelah dikonfirmasi, tagihan baru muncul di Akun > Tagihan (data contoh bertambah). |

Aturan tombol dan gaya mengikuti desain sekarang; satu primary per halaman, kartu putih.

## Pendekatan yang dipertimbangkan
1. **Tambah di halaman yang ada (dipilih):** paling kecil, pola `ResourcePage` dan dialog dipakai ulang.
2. Wizard penuh satu halaman untuk Buat website: lebih mewah, tetapi lebih banyak layar dan belum ada backend untuk mengisinya.
3. Meniru cPanel ikon-ikon (grid alat): asing bagi pelanggan baru, bertentangan dengan tujuan panel yang sederhana.

## Diserahkan ke pembangun
Teks kosong dan data contoh tiap daftar; nama berkas; urutan kolom.

## Pengujian
Tes baru per bagian (buat website tiap jenis, backup buat dan pulihkan, status migrasi, perpanjang membuat tagihan), ditambah tes aturan tombol yang sudah ada.
